// Story script, reactive dialogue state (remembers player actions), and dialogue bar renderer.

export function createDialogueState() {
  return {
    speaker: 'Mara',
    text: 'My last night on the point. The automated beacon arrives at dawn—better check the radio and the lamp.',
    timer: 0,
    isRadio: false,
  };
}

export function sayLine(dialogue, text, speaker = 'Mara', isRadio = false) {
  dialogue.speaker = speaker;
  dialogue.text = text;
  dialogue.timer = 0;
  dialogue.isRadio = isRadio;
}

export function getRadioDialogue(state) {
  if (state.lampLit && !state.logbookRead) {
    return {
      speaker: 'Mara (Radio)',
      text: '"Beam is steady on the east shoal, Mara. Sign off your logbook before dawn."',
      isRadio: true,
    };
  }
  if (state.lampFilled && !state.lampLit) {
    return {
      speaker: 'Mara',
      text: '"Gale force seven off the headland. The reservoir is full—time to strike the wick."',
      isRadio: false,
    };
  }
  return {
    speaker: 'Mara',
    text: '"Storm\'s coming in from the east. The light has to hold one more night—and the lamp reservoir is bone dry."',
    isRadio: false,
  };
}

export function getLampDialogue(state) {
  if (!state.lampFilled) {
    return 'The brass Fresnel lamp is cold and dry. I need to pour kerosene from my oil can before lighting it.';
  }
  if (!state.lampLit) {
    return 'Kerosene glistens in the glass bowl. A single click now will strike the match and wake the beam.';
  }
  if (!state.logbookRead) {
    return 'The warm amber beam cuts through the squall! One last duty: sign and read the old logbook in the sea-chest.';
  }
  return 'The great brass lamp burns bright against the breaking dawn.';
}

export function getChestDialogue(state) {
  if (!state.chestOpen) {
    return 'My father\'s oak sea-chest, locked tight with a salt-bitten brass padlock. My brass key should fit it.';
  }
  if (!state.logbookRead) {
    return 'Inside rests the leather-bound Keeper\'s Logbook, opened to December 7th—forty years of steady watch.';
  }
  return 'The final entry is signed in steady ink: "Light held through the storm. Handing over the watch."';
}

export function drawDialogueBar(ctx, dialogue) {
  const x = 60;
  const y = 532;
  const w = 1160;
  const h = 76;

  ctx.save();
  // Background panel
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(10, 17, 31, 0.92)');
  grad.addColorStop(1, 'rgba(7, 12, 22, 0.96)');
  ctx.fillStyle = grad;
  ctx.strokeStyle = dialogue.isRadio ? 'rgba(132, 214, 196, 0.7)' : 'rgba(232, 186, 104, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  // Speaker badge
  ctx.fillStyle = dialogue.isRadio ? '#183b3b' : '#3a2a14';
  ctx.strokeStyle = dialogue.isRadio ? '#7fe0ca' : '#e8b968';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x + 16, y - 14, 146, 26, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = dialogue.isRadio ? '#bff5e8' : '#ffe3a3';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(dialogue.speaker, x + 89, y + 3);

  // Dialogue line text
  ctx.fillStyle = '#f8efe0';
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(dialogue.text, x + 28, y + 46, w - 56);
  ctx.restore();
}
