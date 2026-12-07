// Inventory definitions, selection logic, custom Canvas 2D item icons, and bottom strip renderer.

export const INVENTORY_BAR = {
  x: 420,
  y: 626,
  width: 440,
  height: 76,
  slotWidth: 196,
  slotHeight: 58,
  gap: 20,
};

export function createInitialInventory() {
  return {
    selectedId: null,
    items: [
      {
        id: 'brass_key',
        name: 'Brass Key',
        shortHint: 'Heavy salt-worn key',
        used: false,
      },
      {
        id: 'oil_can',
        name: 'Oil Can',
        shortHint: 'Full of kerosene',
        used: false,
      },
    ],
  };
}

export function getInventorySlotRects(inventory) {
  const startX = INVENTORY_BAR.x + 14;
  const y = INVENTORY_BAR.y + 9;
  return inventory.items.map((item, idx) => ({
    item,
    x: startX + idx * (INVENTORY_BAR.slotWidth + INVENTORY_BAR.gap),
    y,
    w: INVENTORY_BAR.slotWidth,
    h: INVENTORY_BAR.slotHeight,
  }));
}

export function getSelectedItem(inventory) {
  return inventory.items.find((item) => item.id === inventory.selectedId) || null;
}

export function toggleInventorySelection(inventory, itemId) {
  inventory.selectedId = inventory.selectedId === itemId ? null : itemId;
}

export function hitTestInventory(inventory, x, y) {
  for (const rect of getInventorySlotRects(inventory)) {
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
      return rect.item;
    }
  }
  return null;
}

function drawBrassKeyIcon(ctx, cx, cy, used) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.28);
  const brass = used ? '#9a8458' : '#e6b85c';
  const hi = used ? '#c3b083' : '#ffe39a';
  const dark = '#5c3f14';

  // Bow (ring)
  ctx.lineWidth = 4;
  ctx.strokeStyle = dark;
  ctx.beginPath();
  ctx.arc(-13, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = brass;
  ctx.beginPath();
  ctx.arc(-13, 0, 9, 0, Math.PI * 2);
  ctx.stroke();

  // Shaft
  ctx.fillStyle = brass;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-4, -2.5, 24, 5);
  ctx.strokeRect(-4, -2.5, 24, 5);

  // Teeth
  ctx.fillRect(10, 2.5, 3.5, 6);
  ctx.fillRect(15.5, 2.5, 3.5, 8);

  // Highlight
  ctx.strokeStyle = hi;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-2, -1);
  ctx.lineTo(18, -1);
  ctx.stroke();
  ctx.restore();
}

function drawOilCanIcon(ctx, cx, cy, used) {
  ctx.save();
  ctx.translate(cx, cy);
  const body = used ? '#8c694b' : '#c96f32';
  const hi = used ? '#b59578' : '#f2a45c';
  const dark = '#45210b';

  // Spout
  ctx.strokeStyle = dark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(4, -5);
  ctx.lineTo(20, -15);
  ctx.stroke();
  ctx.strokeStyle = hi;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -5);
  ctx.lineTo(20, -15);
  ctx.stroke();

  // Handle loop
  ctx.strokeStyle = body;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-13, 2, 6, Math.PI * 0.5, Math.PI * 1.65);
  ctx.stroke();

  // Canister body
  ctx.fillStyle = body;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11, 13);
  ctx.lineTo(-9, -2);
  ctx.quadraticCurveTo(0, -9, 9, -2);
  ctx.lineTo(11, 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Specular streak
  ctx.fillStyle = hi;
  ctx.fillRect(-5, 0, 3, 10);

  // Oil drop when still full
  if (!used) {
    ctx.fillStyle = '#ffd066';
    ctx.beginPath();
    ctx.arc(21, -11, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, inventory, hoveredItemId) {
  const { x, y, width, height } = INVENTORY_BAR;

  ctx.save();
  // Outer brass-trimmed tray
  ctx.fillStyle = 'rgba(11, 18, 32, 0.92)';
  ctx.strokeStyle = 'rgba(222, 179, 102, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fill();
  ctx.stroke();

  // Subtle top label
  ctx.fillStyle = '#c8b38a';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKETS', x + 16, y - 5);

  const rects = getInventorySlotRects(inventory);
  for (const slot of rects) {
    const isSelected = inventory.selectedId === slot.item.id;
    const isHovered = hoveredItemId === slot.item.id;

    ctx.fillStyle = isSelected
      ? 'rgba(232, 174, 72, 0.26)'
      : isHovered
        ? 'rgba(232, 174, 72, 0.14)'
        : 'rgba(20, 31, 52, 0.9)';
    ctx.strokeStyle = isSelected
      ? '#ffd479'
      : isHovered
        ? 'rgba(232, 188, 110, 0.8)'
        : 'rgba(148, 165, 194, 0.35)';
    ctx.lineWidth = isSelected ? 2.4 : 1.4;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 7);
    ctx.fill();
    ctx.stroke();

    // Icon badge
    const iconX = slot.x + 31;
    const iconY = slot.y + slot.h / 2;
    ctx.fillStyle = 'rgba(7, 13, 24, 0.72)';
    ctx.beginPath();
    ctx.arc(iconX, iconY, 21, 0, Math.PI * 2);
    ctx.fill();

    if (slot.item.id === 'brass_key') {
      drawBrassKeyIcon(ctx, iconX, iconY, slot.item.used);
    } else {
      drawOilCanIcon(ctx, iconX, iconY, slot.item.used);
    }

    // Item name & state
    ctx.textAlign = 'left';
    ctx.fillStyle = isSelected ? '#ffe6a3' : '#f5ebd6';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(slot.item.name, slot.x + 60, slot.y + 25);

    ctx.fillStyle = slot.item.used ? '#8fa3be' : '#cbb995';
    ctx.font = 'italic 12px Georgia, serif';
    const sub = slot.item.used
      ? slot.item.id === 'oil_can'
        ? 'Empty'
        : 'Chest unlocked'
      : isSelected
        ? 'Selected — click scene'
        : slot.item.shortHint;
    ctx.fillText(sub, slot.x + 60, slot.y + 44);
  }
  ctx.restore();
}
