// Mara — painted lighthouse keeper in a yellow oilskin coat with readable silhouette and stride.

export function drawMara(ctx, state) {
  const { mara, time, lampLit } = state;
  const bob = mara.walking ? Math.abs(Math.sin(mara.walkPhase)) * 5 : Math.sin(time * 2.1) * 1.6;
  const stride = mara.walking ? Math.sin(mara.walkPhase) * 12 : 0;

  ctx.save();
  ctx.translate(mara.x, mara.y);

  // Soft floor shadow
  ctx.fillStyle = 'rgba(4, 8, 16, 0.52)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(mara.facing, 1);
  ctx.translate(0, -bob);

  // Dark rubber rain boots & legs
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#151d2b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-7, -36);
  ctx.lineTo(-9 - stride * 0.65, 8);
  ctx.moveTo(8, -36);
  ctx.lineTo(10 + stride * 0.65, 8);
  ctx.stroke();

  // Boot soles
  ctx.fillStyle = '#0c111b';
  ctx.beginPath();
  ctx.ellipse(-6 - stride * 0.65, 10, 11, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(13 + stride * 0.65, 10, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Yellow oilskin coat body (A-line silhouette)
  const coatGrad = ctx.createLinearGradient(-24, -112, 28, -28);
  coatGrad.addColorStop(0, lampLit ? '#ffd859' : '#e6b835');
  coatGrad.addColorStop(0.55, lampLit ? '#e4a422' : '#c68d1a');
  coatGrad.addColorStop(1, '#8c5c0c');

  ctx.fillStyle = coatGrad;
  ctx.strokeStyle = '#3a2507';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-17, -112);
  ctx.lineTo(17, -112);
  ctx.lineTo(31, -28);
  ctx.quadraticCurveTo(0, -20, -30, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Coat storm flap & brass buttons
  ctx.strokeStyle = 'rgba(72, 42, 6, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(4, -108);
  ctx.lineTo(6, -27);
  ctx.stroke();
  ctx.fillStyle = '#52340b';
  for (let by = -96; by <= -46; by += 16) {
    ctx.beginPath();
    ctx.arc(9, by, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Forward arm swinging slightly
  const armSwing = mara.walking ? -stride * 0.6 : Math.sin(time * 1.6) * 2;
  ctx.fillStyle = lampLit ? '#f2be38' : '#d49d24';
  ctx.strokeStyle = '#3a2507';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -104);
  ctx.quadraticCurveTo(-24, -76, -15 + armSwing, -52);
  ctx.lineTo(-4 + armSwing, -54);
  ctx.quadraticCurveTo(-8, -76, -2, -102);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hand
  ctx.fillStyle = '#e5b899';
  ctx.beginPath();
  ctx.arc(-9 + armSwing, -50, 5.2, 0, Math.PI * 2);
  ctx.fill();

  // Hood folded behind collar
  ctx.fillStyle = '#c48617';
  ctx.strokeStyle = '#3a2507';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-7, -112, 16, 8, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Scarf
  ctx.fillStyle = '#204964';
  ctx.beginPath();
  ctx.roundRect(-13, -118, 26, 9, 4);
  ctx.fill();

  // Head & hair
  ctx.fillStyle = '#ecc0a1';
  ctx.beginPath();
  ctx.arc(2, -133, 15, 0, Math.PI * 2);
  ctx.fill();

  // Wind-swept dark hair silhouette
  ctx.fillStyle = '#211c24';
  ctx.beginPath();
  ctx.arc(0, -137, 15.5, Math.PI * 0.85, Math.PI * 2.1);
  ctx.quadraticCurveTo(-18, -126, -14, -118);
  ctx.lineTo(-4, -122);
  ctx.closePath();
  ctx.fill();

  // Eye
  ctx.fillStyle = '#141720';
  ctx.beginPath();
  ctx.arc(9, -134, 2, 0, Math.PI * 2);
  ctx.fill();

  // Warm rim highlight on coat when lamp is lit
  if (lampLit) {
    ctx.strokeStyle = 'rgba(255, 236, 168, 0.65)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(16, -110);
    ctx.lineTo(29, -30);
    ctx.stroke();
  }

  ctx.restore();
}
