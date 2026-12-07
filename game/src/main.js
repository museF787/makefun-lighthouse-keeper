// Entry point: manages the Canvas 2D loop and draws the Title, Gameplay, and Dawn Ending screens.

import { drawMara } from './character.js';
import { drawDialogueBar } from './dialogue.js';
import { attachInputListeners, createInputState, drawClickRipples, drawHoverCursorLabel } from './input.js';
import { drawInventoryStrip } from './inventory.js';
import { drawLampRoomScene } from './scene.js';
import {
  createWorldState,
  ENDING_RESTART_BUTTON,
  TITLE_START_BUTTON,
  updateWorld,
} from './world.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const state = createWorldState();
const input = createInputState();
attachInputListeners(canvas, state, input);

function drawTitleOverlay(ctx, state, input) {
  ctx.save();
  // Atmospheric dusk vignette behind title text
  const grad = ctx.createRadialGradient(640, 300, 140, 640, 360, 740);
  grad.addColorStop(0, 'rgba(8, 15, 28, 0.35)');
  grad.addColorStop(1, 'rgba(5, 10, 20, 0.86)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Brass title plaque
  ctx.fillStyle = 'rgba(9, 16, 30, 0.84)';
  ctx.strokeStyle = 'rgba(232, 186, 104, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(240, 118, 800, 236, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#d4b47c';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('A POINT-AND-CLICK STORY', 640, 162);

  ctx.fillStyle = '#fff1cf';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText("The Lighthouse Keeper's", 640, 224);
  ctx.fillStyle = '#f2c15a';
  ctx.fillText('Last Night', 640, 276);

  ctx.fillStyle = '#cfd9e8';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('One final watch before the automated beacon takes the point.', 640, 322);

  // Start button
  const { x, y, w, h } = TITLE_START_BUTTON;
  const hover = input.hoveredTitleButton;
  ctx.fillStyle = hover ? '#e8b34c' : '#c99232';
  ctx.strokeStyle = '#ffe5a3';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#121926';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Begin the Watch', x + w / 2, y + 39);

  ctx.fillStyle = '#b9c8dc';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Click hotspots & pockets with mouse, or use Tab / 1-2 / Enter / R', 640, 608);
  ctx.restore();
}

function drawEndingOverlay(ctx, state, input) {
  const alpha = Math.min(1, state.dawnProgress * 1.4);
  ctx.save();
  ctx.globalAlpha = alpha;

  // Warm dawn banner
  ctx.fillStyle = 'rgba(13, 21, 36, 0.84)';
  ctx.strokeStyle = 'rgba(246, 202, 118, 0.85)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(220, 68, 840, 164, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd982';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('Dawn Breaks Over the Headland', 640, 124);

  ctx.fillStyle = '#f5ebd6';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText(
    'The brass lamp sweeps cleanly across the morning sea. Mara closes the logbook—her watch is done.',
    640,
    168
  );
  ctx.fillStyle = '#c8d6e8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Lamp Lit  •  Sea-Chest Opened  •  Final Entry Signed', 640, 204);

  // Play Again button
  const { x, y, w, h } = ENDING_RESTART_BUTTON;
  ctx.fillStyle = input.hoveredRestart ? '#f0be5b' : '#cf9736';
  ctx.strokeStyle = '#ffebb5';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#121926';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Play Again [R]', x + w / 2, y + 36);
  ctx.restore();
}

function renderFrame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (state.screen === 'title') {
    // Show Mara and the softly glowing dusk lamp room behind the title screen
    const previewState = { ...state, lampLit: true };
    drawLampRoomScene(ctx, previewState, null, false, false);
    drawMara(ctx, previewState);
    drawTitleOverlay(ctx, state, input);
    return;
  }

  if (state.screen === 'ending') {
    drawLampRoomScene(ctx, state, null, false, false);
    drawMara(ctx, state);
    drawEndingOverlay(ctx, state, input);
    return;
  }

  drawLampRoomScene(
    ctx,
    state,
    input.hoveredHotspot ? input.hoveredHotspot.id : null,
    input.hoveredRestart,
    true
  );
  drawMara(ctx, state);
  drawDialogueBar(ctx, state.dialogue);
  drawInventoryStrip(ctx, state.inventory, input.hoveredItemId);
  drawClickRipples(ctx, state);
  drawHoverCursorLabel(ctx, state, input);
}

let lastTimestamp = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  updateWorld(state, dt);
  renderFrame();
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
