// Mouse & keyboard input, click ripple feedback, and contextual hover cursor tooltip.

import { playClickTone } from './audio.js';
import { getSelectedItem, hitTestInventory, toggleInventorySelection } from './inventory.js';
import {
  addClickRipple,
  ENDING_RESTART_BUTTON,
  HOTSPOTS,
  hitTestHotspot,
  RESTART_BUTTON,
  startGame,
  TITLE_START_BUTTON,
  walkToAndInteract,
  walkToFloorX,
} from './world.js';

export function createInputState() {
  return {
    mouseX: 640,
    mouseY: 360,
    hoveredHotspot: null,
    hoveredItemId: null,
    hoveredRestart: false,
    hoveredTitleButton: false,
  };
}

function inRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

export function attachInputListeners(canvas, state, input) {
  function refreshHover() {
    const { mouseX, mouseY } = input;
    if (state.screen === 'title') {
      input.hoveredTitleButton = inRect(mouseX, mouseY, TITLE_START_BUTTON);
      input.hoveredHotspot = null;
      input.hoveredItemId = null;
      input.hoveredRestart = false;
      return;
    }
    if (state.screen === 'ending') {
      input.hoveredRestart = inRect(mouseX, mouseY, ENDING_RESTART_BUTTON);
      input.hoveredHotspot = null;
      input.hoveredItemId = null;
      return;
    }
    input.hoveredRestart = inRect(mouseX, mouseY, RESTART_BUTTON);
    const inv = hitTestInventory(state.inventory, mouseX, mouseY);
    input.hoveredItemId = inv ? inv.id : null;
    input.hoveredHotspot = inv ? null : hitTestHotspot(mouseX, mouseY);
  }

  canvas.addEventListener('mousemove', (event) => {
    const pt = canvasPoint(canvas, event);
    input.mouseX = pt.x;
    input.mouseY = pt.y;
    refreshHover();
  });

  canvas.addEventListener('click', (event) => {
    const pt = canvasPoint(canvas, event);
    input.mouseX = pt.x;
    input.mouseY = pt.y;
    refreshHover();

    if (state.screen === 'title') {
      playClickTone(520);
      startGame(state);
      refreshHover();
      return;
    }

    if (state.screen === 'ending') {
      if (inRect(pt.x, pt.y, ENDING_RESTART_BUTTON)) {
        playClickTone(480);
        startGame(state);
        refreshHover();
      }
      return;
    }

    if (inRect(pt.x, pt.y, RESTART_BUTTON)) {
      playClickTone(380);
      startGame(state);
      refreshHover();
      return;
    }

    const invItem = hitTestInventory(state.inventory, pt.x, pt.y);
    if (invItem) {
      playClickTone(540);
      addClickRipple(state, pt.x, pt.y, true);
      toggleInventorySelection(state.inventory, invItem.id);
      return;
    }

    const spot = hitTestHotspot(pt.x, pt.y);
    if (spot) {
      playClickTone(460);
      addClickRipple(state, pt.x, pt.y, true);
      walkToAndInteract(state, spot);
      return;
    }

    // Walking on the lantern-room floor
    if (pt.y >= 415 && pt.y <= 530) {
      playClickTone(320);
      addClickRipple(state, pt.x, pt.y, false);
      state.inventory.selectedId = null;
      walkToFloorX(state, pt.x);
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
      event.preventDefault();
      playClickTone(520);
      startGame(state);
      return;
    }
    if (state.screen === 'ending' && (key === 'enter' || key === ' ' || key === 'r')) {
      event.preventDefault();
      playClickTone(480);
      startGame(state);
      return;
    }
    if (state.screen !== 'play') return;

    if (key === 'r') {
      playClickTone(380);
      startGame(state);
    } else if (key === '1') {
      playClickTone(540);
      toggleInventorySelection(state.inventory, 'brass_key');
    } else if (key === '2') {
      playClickTone(540);
      toggleInventorySelection(state.inventory, 'oil_can');
    } else if (key === 'escape') {
      state.inventory.selectedId = null;
    } else if (key === 'tab') {
      event.preventDefault();
      state.focusHotspotIndex = (state.focusHotspotIndex + 1) % HOTSPOTS.length;
      const spot = HOTSPOTS[state.focusHotspotIndex];
      input.mouseX = spot.x + spot.w / 2;
      input.mouseY = spot.y + spot.h / 2;
      refreshHover();
    } else if (key === 'enter' || key === ' ') {
      const spot = input.hoveredHotspot || HOTSPOTS[Math.max(0, state.focusHotspotIndex)];
      if (spot) {
        event.preventDefault();
        playClickTone(460);
        addClickRipple(state, spot.x + spot.w / 2, spot.y + spot.h / 2, true);
        walkToAndInteract(state, spot);
      }
    }
  });
}

export function drawClickRipples(ctx, state) {
  for (const ripple of state.ripples) {
    const t = ripple.age / 0.45;
    ctx.save();
    ctx.strokeStyle = ripple.warm
      ? `rgba(255, 224, 132, ${1 - t})`
      : `rgba(176, 214, 245, ${0.85 * (1 - t)})`;
    ctx.lineWidth = 2.4 * (1 - t * 0.5);
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, 8 + t * 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawHoverCursorLabel(ctx, state, input) {
  if (state.screen !== 'play') return;

  const selected = getSelectedItem(state.inventory);
  let label = '';
  if (input.hoveredHotspot) {
    const targetName = input.hoveredHotspot.getLabel(state);
    label = selected ? `Use ${selected.name} on ${targetName}` : targetName;
  } else if (input.hoveredItemId) {
    const item = state.inventory.items.find((i) => i.id === input.hoveredItemId);
    if (item) {
      label = state.inventory.selectedId === item.id ? `Put away ${item.name}` : `Select ${item.name}`;
    }
  } else if (selected) {
    label = `Holding ${selected.name}`;
  }

  if (!label) return;

  ctx.save();
  ctx.font = 'bold 14px Georgia, serif';
  const padding = 12;
  const tw = ctx.measureText(label).width;
  const bw = tw + padding * 2;
  const bh = 28;
  const bx = Math.max(14, Math.min(1266 - bw, input.mouseX + 16));
  const by = Math.max(14, input.mouseY - 36);

  ctx.fillStyle = 'rgba(10, 17, 30, 0.92)';
  ctx.strokeStyle = '#ebc16d';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff0cb';
  ctx.textAlign = 'left';
  ctx.fillText(label, bx + padding, by + 19);
  ctx.restore();
}
