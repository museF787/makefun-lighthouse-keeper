// Painted Canvas 2D renderer for the lighthouse lamp room, twilight/dawn sea, and 3 hotspots.

import { HOTSPOTS, RESTART_BUTTON } from './world.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpColor(c1, c2, t) {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r},${g},${b})`;
}

function drawSkyAndSea(ctx, state, dawn) {
  // Sky gradient (deep twilight blue -> warm rose/amber dawn)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 320);
  skyGrad.addColorStop(0, lerpColor([8, 17, 38], [28, 48, 86], dawn));
  skyGrad.addColorStop(0.55, lerpColor([18, 36, 72], [116, 86, 112], dawn));
  skyGrad.addColorStop(1, lerpColor([36, 58, 92], [244, 168, 94], dawn));
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1280, 325);

  // Subtle stars at dusk
  if (dawn < 0.75) {
    ctx.fillStyle = `rgba(225, 238, 255, ${(1 - dawn) * 0.65})`;
    const stars = [
      [140, 62], [230, 94], [380, 52], [490, 88], [760, 56],
      [880, 92], [1030, 68], [1140, 102], [290, 130], [960, 126],
    ];
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Rising sun glow at dawn
  if (dawn > 0.05) {
    const sunGrad = ctx.createRadialGradient(930, 305, 10, 930, 305, 280);
    sunGrad.addColorStop(0, `rgba(255, 238, 178, ${dawn * 0.9})`);
    sunGrad.addColorStop(0.4, `rgba(248, 165, 88, ${dawn * 0.55})`);
    sunGrad.addColorStop(1, 'rgba(248, 165, 88, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(580, 30, 700, 310);
  }

  // Distant storm clouds
  ctx.fillStyle = lerpColor([14, 27, 54], [150, 104, 108], dawn);
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 250 + state.time * 4) % 1440) - 80;
    const cy = 120 + (i % 3) * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 130, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant rocky headland silhouette
  ctx.fillStyle = lerpColor([11, 21, 42], [44, 46, 68], dawn);
  ctx.beginPath();
  ctx.moveTo(0, 316);
  ctx.lineTo(0, 278);
  ctx.quadraticCurveTo(140, 255, 260, 288);
  ctx.lineTo(360, 316);
  ctx.closePath();
  ctx.fill();

  // Deep-blue sea
  const seaGrad = ctx.createLinearGradient(0, 310, 0, 425);
  seaGrad.addColorStop(0, lerpColor([16, 36, 68], [62, 86, 118], dawn));
  seaGrad.addColorStop(1, lerpColor([8, 19, 39], [28, 46, 74], dawn));
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, 310, 1280, 118);

  // Rolling sea shimmer lines
  ctx.strokeStyle = dawn > 0.3
    ? `rgba(255, 210, 138, ${0.28 + dawn * 0.35})`
    : 'rgba(130, 174, 224, 0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const wy = 324 + row * 18;
    for (let col = 0; col < 9; col++) {
      const wx = ((col * 160 + row * 45 + Math.sin(state.time * 1.4 + row + col) * 14) % 1280);
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 42 - row * 4, wy);
      ctx.stroke();
    }
  }

  // Sweeping lighthouse beam over the outside sea when lit
  if (state.lampLit || dawn > 0.01) {
    const sweep = Math.sin(state.beamAngle) * 0.36;
    ctx.save();
    ctx.translate(640, 232);
    for (const dir of [-1, 1]) {
      const beamGrad = ctx.createLinearGradient(0, 0, dir * 640, 0);
      beamGrad.addColorStop(0, 'rgba(255, 224, 130, 0.42)');
      beamGrad.addColorStop(0.5, 'rgba(255, 200, 96, 0.16)');
      beamGrad.addColorStop(1, 'rgba(255, 190, 80, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(dir * 660, -95 + sweep * 140 * dir);
      ctx.lineTo(dir * 660, 75 + sweep * 140 * dir);
      ctx.lineTo(0, 18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Rain streaks on the lantern glass at dusk (fading out at dawn)
  if (dawn < 0.8) {
    ctx.strokeStyle = `rgba(176, 206, 238, ${(1 - dawn) * 0.22})`;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 34; i++) {
      const rx = ((i * 41 + state.time * 95) % 1280);
      const ry = ((i * 73 + state.time * 260) % 390);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 20);
      ctx.stroke();
    }
  }
}

function drawLanternRoomArchitecture(ctx, state) {
  // Cast-iron window mullions
  ctx.strokeStyle = '#152033';
  ctx.lineWidth = 10;
  const pillars = [70, 260, 455, 825, 1020, 1210];
  for (const px of pillars) {
    ctx.beginPath();
    ctx.moveTo(px, 38);
    ctx.lineTo(px, 415);
    ctx.stroke();
  }
  // Horizontal window cross-bar
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 215);
  ctx.lineTo(1280, 215);
  ctx.stroke();

  // Curved iron lantern dome ceiling
  const domeGrad = ctx.createLinearGradient(0, 0, 0, 72);
  domeGrad.addColorStop(0, '#09101d');
  domeGrad.addColorStop(1, '#1a273d');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(1280, 0);
  ctx.lineTo(1280, 68);
  ctx.quadraticCurveTo(640, 26, 0, 68);
  ctx.closePath();
  ctx.fill();

  // Lower stone & iron gallery wall
  const wallGrad = ctx.createLinearGradient(0, 395, 0, 448);
  wallGrad.addColorStop(0, '#222f46');
  wallGrad.addColorStop(1, '#131c2e');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 395, 1280, 52);

  // Brass handrail along the gallery sill
  ctx.fillStyle = '#9a763a';
  ctx.fillRect(0, 392, 1280, 7);
  ctx.fillStyle = '#d8b060';
  ctx.fillRect(0, 392, 1280, 2.5);

  // Weathered timber plank floor
  const floorGrad = ctx.createLinearGradient(0, 445, 0, 720);
  floorGrad.addColorStop(0, state.lampLit ? '#3c2b1d' : '#241d19');
  floorGrad.addColorStop(0.5, '#191414');
  floorGrad.addColorStop(1, '#0c0d14');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 445, 1280, 275);

  // Floor plank seams
  ctx.strokeStyle = 'rgba(8, 6, 6, 0.55)';
  ctx.lineWidth = 1.5;
  for (let fy = 468; fy <= 530; fy += 20) {
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(1280, fy);
    ctx.stroke();
  }
  for (let fx = 120; fx < 1280; fx += 180) {
    ctx.beginPath();
    ctx.moveTo(fx, 445);
    ctx.lineTo(fx - 35, 535);
    ctx.stroke();
  }
}

function drawBrassLamp(ctx, state, isHovered) {
  const cx = 640;
  const lit = state.lampLit;
  const filled = state.lampFilled;
  const pulse = lit ? Math.sin(state.time * 5.2) * 0.06 + 0.94 : 0;

  ctx.save();
  // Warm ambient glow when lit
  if (lit) {
    const glow = ctx.createRadialGradient(cx, 232, 16, cx, 232, 340);
    glow.addColorStop(0, `rgba(255, 236, 158, ${0.72 * pulse})`);
    glow.addColorStop(0.35, `rgba(246, 174, 62, ${0.32 * pulse})`);
    glow.addColorStop(1, 'rgba(246, 148, 42, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, 232, 340, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cast-iron pedestal base
  ctx.fillStyle = '#1b2434';
  ctx.strokeStyle = isHovered ? '#ffd878' : '#4a5a74';
  ctx.lineWidth = isHovered ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 56, 466);
  ctx.lineTo(cx - 38, 345);
  ctx.lineTo(cx + 38, 345);
  ctx.lineTo(cx + 56, 466);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brass pedestal collar & rotating gear wheel
  ctx.fillStyle = '#b98838';
  ctx.fillRect(cx - 48, 332, 96, 18);
  ctx.fillStyle = '#e7bd66';
  ctx.fillRect(cx - 44, 335, 88, 5);

  // Brass oil reservoir bowl
  const bowlGrad = ctx.createLinearGradient(cx - 44, 300, cx + 44, 300);
  bowlGrad.addColorStop(0, '#7c5318');
  bowlGrad.addColorStop(0.5, '#e6b85a');
  bowlGrad.addColorStop(1, '#7c5318');
  ctx.fillStyle = bowlGrad;
  ctx.beginPath();
  ctx.roundRect(cx - 42, 294, 84, 38, 10);
  ctx.fill();
  ctx.strokeStyle = isHovered ? '#ffe08a' : '#4d320b';
  ctx.lineWidth = isHovered ? 2.4 : 1.6;
  ctx.stroke();

  // Oil level sight-glass indicator
  ctx.fillStyle = '#0e1726';
  ctx.fillRect(cx - 10, 303, 20, 20);
  if (filled) {
    ctx.fillStyle = '#f0a630';
    ctx.fillRect(cx - 8, 307, 16, 14);
  }

  // Fresnel glass lens housing
  ctx.fillStyle = lit ? 'rgba(255, 232, 152, 0.42)' : 'rgba(154, 188, 224, 0.16)';
  ctx.strokeStyle = isHovered ? '#ffe496' : '#c89e4b';
  ctx.lineWidth = isHovered ? 3 : 2.2;
  ctx.beginPath();
  ctx.roundRect(cx - 54, 174, 108, 120, 14);
  ctx.fill();
  ctx.stroke();

  // Concentric Fresnel prism rings
  ctx.strokeStyle = lit ? 'rgba(255, 244, 198, 0.78)' : 'rgba(182, 212, 240, 0.38)';
  ctx.lineWidth = 2;
  for (const r of [18, 32, 46]) {
    ctx.beginPath();
    ctx.arc(cx, 234, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Flame core when lit
  if (lit) {
    ctx.fillStyle = '#fff9d6';
    ctx.beginPath();
    ctx.ellipse(cx, 234, 13, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb833';
    ctx.beginPath();
    ctx.ellipse(cx, 237, 7, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Unlit wick
    ctx.fillStyle = '#332922';
    ctx.fillRect(cx - 5, 250, 10, 16);
  }

  // Brass top cap & chimney vent
  ctx.fillStyle = '#c4923c';
  ctx.beginPath();
  ctx.moveTo(cx - 58, 174);
  ctx.lineTo(cx - 22, 148);
  ctx.lineTo(cx + 22, 148);
  ctx.lineTo(cx + 58, 174);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4f350c';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.restore();
}

function drawSeaChest(ctx, state, isHovered) {
  const x = 172;
  const y = 414;
  const w = 158;
  const h = 82;

  ctx.save();
  // Floor shadow
  ctx.fillStyle = 'rgba(4, 8, 14, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 4, 92, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Open lid behind chest when unlocked
  if (state.chestOpen) {
    ctx.fillStyle = '#472c18';
    ctx.strokeStyle = isHovered ? '#ffe08a' : '#26160b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 2);
    ctx.lineTo(x + 18, y - 42);
    ctx.lineTo(x + w - 12, y - 42);
    ctx.lineTo(x + w - 4, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Old Keeper's Logbook resting inside
    ctx.fillStyle = '#733124';
    ctx.fillRect(x + 34, y - 16, 86, 22);
    ctx.fillStyle = '#f3e3bd';
    ctx.fillRect(x + 40, y - 13, 74, 15);
    ctx.strokeStyle = '#7a6244';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 77, y - 13);
    ctx.lineTo(x + 77, y + 2);
    ctx.stroke();
  }

  // Oak chest body
  const woodGrad = ctx.createLinearGradient(x, y, x, y + h);
  woodGrad.addColorStop(0, '#6a4224');
  woodGrad.addColorStop(1, '#3d2412');
  ctx.fillStyle = woodGrad;
  ctx.strokeStyle = isHovered ? '#ffe08a' : '#231309';
  ctx.lineWidth = isHovered ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();

  // Closed lid rim
  if (!state.chestOpen) {
    ctx.fillStyle = '#7a4d2b';
    ctx.beginPath();
    ctx.roundRect(x - 4, y - 14, w + 8, 22, 6);
    ctx.fill();
    ctx.stroke();
  }

  // Brass corner straps
  ctx.fillStyle = '#c99944';
  ctx.fillRect(x + 16, y, 12, h);
  ctx.fillRect(x + w - 28, y, 12, h);

  // Brass padlock (locked vs unlatched)
  const lockX = x + w / 2;
  const lockY = y + 18;
  if (!state.chestOpen) {
    ctx.strokeStyle = '#e5bd67';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(lockX, lockY - 6, 8, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#d4a348';
    ctx.strokeStyle = '#4c320c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(lockX - 11, lockY - 5, 22, 22, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2b1b06';
    ctx.beginPath();
    ctx.arc(lockX, lockY + 6, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawOldRadio(ctx, state, isHovered) {
  const tx = 918;
  const ty = 392;

  ctx.save();
  // Wooden radio table
  ctx.fillStyle = '#3b2618';
  ctx.strokeStyle = '#1f130b';
  ctx.lineWidth = 1.8;
  ctx.fillRect(tx, ty, 180, 14);
  ctx.strokeRect(tx, ty, 180, 14);
  ctx.fillRect(tx + 12, ty + 14, 14, 72);
  ctx.fillRect(tx + 154, ty + 14, 14, 72);

  // Vintage marine transceiver chassis
  const rx = tx + 22;
  const ry = ty - 74;
  const rw = 136;
  const rh = 74;
  ctx.fillStyle = '#253342';
  ctx.strokeStyle = isHovered ? '#ffe08a' : '#101822';
  ctx.lineWidth = isHovered ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, rh, 8);
  ctx.fill();
  ctx.stroke();

  // Antenna whip
  ctx.strokeStyle = '#9aaec4';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(rx + rw - 16, ry);
  ctx.lineTo(rx + rw + 6, ry - 68);
  ctx.stroke();

  // Glowing frequency dial
  const glowPulse = 0.78 + Math.sin(state.time * 4.5) * 0.22;
  ctx.fillStyle = `rgba(116, 224, 198, ${0.28 + glowPulse * 0.25})`;
  ctx.fillRect(rx + 14, ry + 14, 68, 22);
  ctx.strokeStyle = '#6ad4bc';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(rx + 14, ry + 14, 68, 22);

  // Frequency needle
  ctx.strokeStyle = '#ff9852';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx + 46, ry + 15);
  ctx.lineTo(rx + 46, ry + 35);
  ctx.stroke();

  // Speaker grille slats
  ctx.fillStyle = '#141d29';
  for (let sy = ry + 44; sy <= ry + 62; sy += 6) {
    ctx.fillRect(rx + 14, sy, 68, 3);
  }

  // Brass tuning knobs
  ctx.fillStyle = '#d4a652';
  ctx.strokeStyle = '#4a320e';
  ctx.lineWidth = 1.5;
  for (const ky of [ry + 25, ry + 52]) {
    ctx.beginPath();
    ctx.arc(rx + 108, ky, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Live amber indicator LED
  ctx.fillStyle = state.radioChecked ? '#7ef5d8' : '#ffb84d';
  ctx.beginPath();
  ctx.arc(rx + 124, ry + 12, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTopHud(ctx, state, hoveredRestart) {
  ctx.save();
  // Subtle objective tracker top-left
  ctx.fillStyle = 'rgba(9, 16, 29, 0.78)';
  ctx.strokeStyle = 'rgba(222, 182, 108, 0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(20, 18, 336, 36, 8);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e7d5b2';
  ctx.fillText('LAST WATCH:', 34, 41);

  ctx.fillStyle = state.lampLit ? '#92e8b8' : '#f2c26b';
  ctx.fillText(state.lampLit ? '● Lamp Lit' : '○ Light Lamp', 138, 41);

  ctx.fillStyle = state.logbookRead ? '#92e8b8' : '#f2c26b';
  ctx.fillText(state.logbookRead ? '● Log Signed' : '○ Read Logbook', 238, 41);

  // Restart button top-right
  const { x, y, w, h } = RESTART_BUTTON;
  ctx.fillStyle = hoveredRestart ? 'rgba(232, 182, 88, 0.28)' : 'rgba(9, 16, 29, 0.78)';
  ctx.strokeStyle = hoveredRestart ? '#ffe08a' : 'rgba(222, 182, 108, 0.48)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f5e8ce';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Restart [R]', x + w / 2, y + 22);
  ctx.restore();
}

function drawHotspotPips(ctx, state, hoveredHotspotId) {
  // Subtle inviting glint on each usable hotspot so they read as interactive at a glance
  for (const spot of HOTSPOTS) {
    const hovered = hoveredHotspotId === spot.id;
    const cx = spot.x + spot.w / 2;
    const cy = spot.id === 'brass_lamp' ? 234 : spot.y + 30;
    const pulse = 0.55 + Math.sin(state.time * 3.2 + cx) * 0.25;
    ctx.save();
    ctx.strokeStyle = hovered
      ? 'rgba(255, 232, 148, 0.95)'
      : `rgba(245, 206, 122, ${0.42 * pulse})`;
    ctx.lineWidth = hovered ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, hovered ? 12 : 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawLampRoomScene(ctx, state, hoveredHotspotId, hoveredRestart, showHud = true) {
  const dawn = state.screen === 'ending' ? state.dawnProgress : 0;
  drawSkyAndSea(ctx, state, dawn);
  drawLanternRoomArchitecture(ctx, state);
  drawSeaChest(ctx, state, hoveredHotspotId === 'sea_chest');
  drawBrassLamp(ctx, state, hoveredHotspotId === 'brass_lamp');
  drawOldRadio(ctx, state, hoveredHotspotId === 'old_radio');

  if (showHud) {
    drawHotspotPips(ctx, state, hoveredHotspotId);
    drawTopHud(ctx, state, hoveredRestart);
  }
}
