// Core game state, hotspot geometry, Mara's movement, and story-driven puzzle logic.

import { playPuzzleChime, playRadioStatic } from './audio.js';
import {
  createDialogueState,
  getChestDialogue,
  getLampDialogue,
  getRadioDialogue,
  sayLine,
} from './dialogue.js';
import { createInitialInventory, getSelectedItem } from './inventory.js';

export const RESTART_BUTTON = { x: 1148, y: 18, w: 112, h: 34 };
export const TITLE_START_BUTTON = { x: 500, y: 500, w: 280, h: 62 };
export const ENDING_RESTART_BUTTON = { x: 500, y: 548, w: 280, h: 58 };

export const HOTSPOTS = [
  {
    id: 'sea_chest',
    x: 165,
    y: 382,
    w: 175,
    h: 118,
    standX: 378,
    getLabel(state) {
      if (!state.chestOpen) return 'Locked Sea-Chest';
      return state.logbookRead ? 'Open Sea-Chest (Logbook Signed)' : 'Open Sea-Chest — Old Logbook';
    },
  },
  {
    id: 'brass_lamp',
    x: 548,
    y: 152,
    w: 184,
    h: 300,
    standX: 486,
    getLabel(state) {
      if (!state.lampFilled) return 'Brass Oil Lamp (Dry)';
      if (!state.lampLit) return 'Brass Oil Lamp (Ready to Light)';
      return 'Brass Oil Lamp (Lit)';
    },
  },
  {
    id: 'old_radio',
    x: 912,
    y: 312,
    w: 192,
    h: 152,
    standX: 862,
    getLabel(state) {
      return state.radioChecked ? 'Old Marine Radio (Storm Watch)' : 'Old Marine Radio';
    },
  },
];

export function createWorldState() {
  return {
    screen: 'title', // 'title' | 'play' | 'ending'
    time: 0,
    dawnProgress: 0,
    beamAngle: 0,
    lampFilled: false,
    lampLit: false,
    chestOpen: false,
    logbookRead: false,
    radioChecked: false,
    mara: {
      x: 472,
      y: 478,
      targetX: 472,
      facing: 1,
      walking: false,
      walkPhase: 0,
      pendingAction: null,
    },
    inventory: createInitialInventory(),
    dialogue: createDialogueState(),
    ripples: [],
    focusHotspotIndex: -1,
  };
}

export function startGame(state) {
  const fresh = createWorldState();
  Object.assign(state, fresh);
  state.screen = 'play';
}

export function hitTestHotspot(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

export function addClickRipple(state, x, y, warm = true) {
  state.ripples.push({ x, y, age: 0, warm });
}

export function walkToAndInteract(state, hotspot) {
  const selected = getSelectedItem(state.inventory);
  state.mara.targetX = hotspot.standX;
  state.mara.pendingAction = {
    hotspotId: hotspot.id,
    itemId: selected ? selected.id : null,
  };
  if (Math.abs(state.mara.x - hotspot.standX) < 10) {
    state.mara.x = hotspot.standX;
    state.mara.walking = false;
    resolveInteraction(state, state.mara.pendingAction);
    state.mara.pendingAction = null;
  } else {
    state.mara.walking = true;
    state.mara.facing = hotspot.standX >= state.mara.x ? 1 : -1;
  }
}

export function walkToFloorX(state, x) {
  const clamped = Math.max(350, Math.min(895, x));
  state.mara.targetX = clamped;
  state.mara.pendingAction = null;
  state.mara.facing = clamped >= state.mara.x ? 1 : -1;
  state.mara.walking = Math.abs(clamped - state.mara.x) > 6;
}

function checkWinCondition(state) {
  if (state.lampLit && state.logbookRead && state.screen === 'play') {
    state.screen = 'ending';
    state.dawnProgress = 0;
    playPuzzleChime('dawn');
  }
}

function resolveInteraction(state, action) {
  const { hotspotId, itemId } = action;

  // Face the object Mara is interacting with
  const spot = HOTSPOTS.find((h) => h.id === hotspotId);
  if (spot) {
    const center = spot.x + spot.w / 2;
    state.mara.facing = center >= state.mara.x ? 1 : -1;
  }

  if (hotspotId === 'old_radio') {
    state.radioChecked = true;
    playRadioStatic();
    if (itemId) {
      state.inventory.selectedId = null;
      sayLine(state.dialogue, 'No need to use that on the radio—just the tuning dial answers back.');
      return;
    }
    const line = getRadioDialogue(state);
    sayLine(state.dialogue, line.text, line.speaker, line.isRadio);
    return;
  }

  if (hotspotId === 'brass_lamp') {
    if (itemId === 'oil_can') {
      state.inventory.selectedId = null;
      if (!state.lampFilled) {
        state.lampFilled = true;
        const can = state.inventory.items.find((i) => i.id === 'oil_can');
        if (can) can.used = true;
        playPuzzleChime('action');
        sayLine(
          state.dialogue,
          'I tip the oil can into the brass font until it brims. Click the lamp once more to light the wick.'
        );
      } else {
        sayLine(state.dialogue, 'The lamp reservoir is already full of kerosene.');
      }
      return;
    }
    if (itemId === 'brass_key') {
      state.inventory.selectedId = null;
      sayLine(state.dialogue, 'The brass key belongs to a padlock, not the Fresnel lamp.');
      return;
    }
    if (state.lampFilled && !state.lampLit) {
      state.lampLit = true;
      playPuzzleChime('ignite');
      sayLine(
        state.dialogue,
        state.logbookRead
          ? 'The wick catches! Warm amber light floods the lantern room as dawn breaks over the sea.'
          : 'The wick catches with a warm roar! Now I just need to open the sea-chest and read the old logbook.'
      );
      checkWinCondition(state);
      return;
    }
    sayLine(state.dialogue, getLampDialogue(state));
    return;
  }

  if (hotspotId === 'sea_chest') {
    if (itemId === 'brass_key') {
      state.inventory.selectedId = null;
      if (!state.chestOpen) {
        state.chestOpen = true;
        const key = state.inventory.items.find((i) => i.id === 'brass_key');
        if (key) key.used = true;
        playPuzzleChime('unlock');
        sayLine(
          state.dialogue,
          'The salt-crusted padlock gives way! Inside lies my father\'s old logbook—click the open chest to read it.'
        );
      } else {
        sayLine(state.dialogue, 'The sea-chest is already unlocked.');
      }
      return;
    }
    if (itemId === 'oil_can') {
      state.inventory.selectedId = null;
      sayLine(state.dialogue, 'I\'d rather not spill kerosene over forty years of keeper logs.');
      return;
    }
    if (state.chestOpen && !state.logbookRead) {
      state.logbookRead = true;
      playPuzzleChime('action');
      sayLine(
        state.dialogue,
        state.lampLit
          ? '"Dec 7 — Light held through the eastern gale. Forty years of watch, safely kept." Dawn is breaking.'
          : '"Dec 7 — Never let the headland go dark." I\'ve signed the final page; now the lamp must be lit.'
      );
      checkWinCondition(state);
      return;
    }
    sayLine(state.dialogue, getChestDialogue(state));
  }
}

export function updateWorld(state, dt) {
  state.time += dt;
  state.dialogue.timer += dt;

  if (state.lampLit || state.screen === 'ending') {
    state.beamAngle += dt * 0.65;
  }
  if (state.screen === 'ending') {
    state.dawnProgress = Math.min(1, state.dawnProgress + dt * 0.35);
  }

  // Update Mara's brisk walk
  const mara = state.mara;
  if (mara.walking) {
    const speed = 420;
    const dx = mara.targetX - mara.x;
    const step = Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
    mara.x += step;
    mara.walkPhase += dt * 11;
    if (Math.abs(mara.targetX - mara.x) < 2) {
      mara.x = mara.targetX;
      mara.walking = false;
      if (mara.pendingAction) {
        const pending = mara.pendingAction;
        mara.pendingAction = null;
        resolveInteraction(state, pending);
      }
    }
  } else {
    mara.walkPhase = 0;
  }

  // Update click ripples
  for (let i = state.ripples.length - 1; i >= 0; i--) {
    state.ripples[i].age += dt;
    if (state.ripples[i].age > 0.45) state.ripples.splice(i, 1);
  }
}
