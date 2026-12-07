// Story-driven puzzle rules, dialogue choice handlers, and deterministic preset progression.

import { recordMemory } from './npcMemory.js';
import { getBramDialogue, getOrinDialogue } from './npcMemory.js';
import { ITEM_DATA, SCENE_DATA } from './storyData.js';
import { addItem, hasItem, recordLook, removeItem, visitScene } from './state.js';

function setDialogue(state, speaker, speakerId, text, memoryTag = null, choices = null) {
  state.dialogue = { speaker, speakerId, text, memoryTag, choices };
}

function showToast(state, msg) {
  state.ui.toastText = msg;
  state.ui.toastTimer = 2.6;
}

export function isSolsticeComplete(state) {
  const f = state.flags;
  return Boolean(f.louverOiled && f.prismSeated && f.eastMirrorAngle === 30 && f.crownMirrorAligned);
}

export function executeDialogueChoice(state, choiceId, audio) {
  if (choiceId === 'orin_accept_key') {
    state.flags.spokenToOrin = true;
    if (!state.flags.hasSluiceKey) {
      state.flags.hasSluiceKey = true;
      addItem(state, 'sluice_key');
      audio?.playPickup();
      showToast(state, 'Received Brass Sluice Key');
    }
    setDialogue(
      state,
      'Master Orin',
      'orin',
      'Use the brass key on the cistern grate, scoop Bram’s olive-ash flux inside the hall, and let the glory-hole heal that cracked amber blank.',
      state.memories.checked_sundial_first ? 'Orin remembers: Checked Sun-Dial' : null,
      null,
    );
    return;
  }

  if (choiceId === 'orin_ask_terrace') {
    setDialogue(
      state,
      'Master Orin',
      'orin',
      'Up on the terrace, the copper wheel needs beeswax to open. Then align the East Mirror to thirty degrees—just as my furnace ledger notes.',
      null,
      [{ id: 'orin_accept_key', label: 'Take Brass Sluice Key' }],
    );
    return;
  }

  if (choiceId === 'bram_flux_hint') {
    setDialogue(
      state,
      'Bram',
      'bram',
      'Right beside my ledger on the cedar bench—a terracotta bowl of pale olive-ash. A single pinch clears cloudiness out of amber glass.',
    );
    return;
  }

  if (choiceId === 'bram_angle_tip') {
    setDialogue(
      state,
      'Bram',
      'bram',
      'Set the East Mirror to 30°, seat the Sun-Prism in the center ring, grease the stuck copper wheel, and turn the Valley Crown Mirror last.',
    );
    return;
  }

  if (choiceId === 'bram_thanks') {
    setDialogue(
      state,
      'Tala',
      'tala',
      'I’ll light the ridge before sunset, Bram. Meet us up on the terrace when the valley turns gold!',
    );
  }
}

export function executeHotspotInteraction(state, hotspotId, selectedItem, audio) {
  const scene = SCENE_DATA[state.scene];
  const hotspot = scene?.hotspots.find((h) => h.id === hotspotId);
  if (!hotspot) return;

  if (selectedItem) {
    executeItemUse(state, selectedItem, hotspot, audio);
    return;
  }

  // Scene travel hotspots
  if (hotspot.verb === 'travel' && hotspot.targetScene) {
    const prev = state.scene;
    visitScene(state, hotspot.targetScene);
    const dest = SCENE_DATA[hotspot.targetScene];
    const spawn = dest.entryPoints[prev] ?? dest.entryPoints.default;
    state.tala.x = spawn.x;
    state.tala.y = spawn.y;
    state.tala.targetX = spawn.x;
    state.tala.targetY = spawn.y;
    state.tala.facing = spawn.facing;
    state.tala.walking = false;
    state.tala.pendingAction = null;
    audio?.playStep();

    if (hotspot.targetScene === 'furnace') {
      const bramLine = getBramDialogue(state);
      setDialogue(state, bramLine.speaker, bramLine.speakerId, bramLine.text, bramLine.memoryTag, bramLine.choices);
    } else if (hotspot.targetScene === 'courtyard') {
      const orinLine = getOrinDialogue(state);
      setDialogue(state, orinLine.speaker, orinLine.speakerId, orinLine.text, orinLine.memoryTag, orinLine.choices);
    } else {
      setDialogue(
        state,
        'Tala',
        'tala',
        state.flags.solsticeAwakened
          ? 'Look at the valley ridge—every olive grove glows with golden refracted light!'
          : 'High above the olive hills. The copper louver is jammed, and the brass mirrors await alignment.',
      );
    }
    return;
  }

  // NPCs
  if (hotspotId === 'orin_npc') {
    state.flags.spokenToOrin = true;
    const d = getOrinDialogue(state);
    setDialogue(state, d.speaker, d.speakerId, d.text, d.memoryTag, d.choices);
    return;
  }

  if (hotspotId === 'bram_npc') {
    const d = getBramDialogue(state);
    setDialogue(state, d.speaker, d.speakerId, d.text, d.memoryTag, d.choices);
    return;
  }

  // Interactive courtyard hotspots
  if (hotspotId === 'sundial_plinth') {
    const looks = recordLook(state, hotspotId);
    if (!state.flags.spokenToOrin) {
      recordMemory(state, 'checked_sundial_first');
    }
    setDialogue(
      state,
      'Tala',
      'tala',
      looks >= 2 ? hotspot.lookAgain : hotspot.lookFirst,
      state.memories.checked_sundial_first ? 'Memory: Checked Sun-Dial' : null,
    );
    return;
  }

  if (hotspotId === 'wind_chimes') {
    recordLook(state, hotspotId);
    const newlyRang = recordMemory(state, 'rang_wind_chimes');
    state.ui.chimeRingTimer = 2.0;
    audio?.playChime();
    setDialogue(
      state,
      'Tala',
      'tala',
      newlyRang
        ? 'Bright brass resonance washes across the terracotta tiles—thirty, sixty, ninety, and crown.'
        : hotspot.lookAgain,
      'Memory: Brass Wind-Chimes',
    );
    return;
  }

  if (hotspotId === 'cistern_sluice') {
    const looks = recordLook(state, hotspotId);
    if (!state.flags.sluiceUnlocked) {
      if (hasItem(state, 'sluice_key')) {
        state.flags.sluiceUnlocked = true;
        state.flags.tookAmberBlank = true;
        removeItem(state, 'sluice_key');
        addItem(state, 'amber_blank');
        audio?.playWater();
        showToast(state, 'Retrieved Cracked Amber Blank');
        setDialogue(
          state,
          'Tala',
          'tala',
          'The brass key turns smoothly! Cold spring water parts around last year’s Cracked Amber Blank—time to re-melt it in Bram’s kiln.',
        );
      } else {
        setDialogue(
          state,
          'Tala',
          'tala',
          looks >= 2 ? hotspot.lookAgain : hotspot.lookFirst,
        );
      }
      return;
    }

    if (hasItem(state, 'hot_prism')) {
      quenchHotPrism(state, 'cistern', audio);
      return;
    }

    setDialogue(state, 'Tala', 'tala', hotspot.lookAgain);
    return;
  }

  // Furnace hall hotspots
  if (hotspotId === 'ledger_bench') {
    const looks = recordLook(state, hotspotId);
    if (!state.flags.tookAshFlux) {
      state.flags.tookAshFlux = true;
      addItem(state, 'ash_flux');
      audio?.playPickup();
      showToast(state, 'Collected Olive-Ash Flux');
      setDialogue(
        state,
        'Tala',
        'tala',
        'I scooped a measure of silvery Olive-Ash Flux from the ceramic bowl. Beside it lies Orin’s solstice glass-ledger.',
      );
      return;
    }
    if (!state.flags.readLedger) {
      state.flags.readLedger = true;
      recordMemory(state, 'studied_glass_ledger');
      setDialogue(
        state,
        'Tala',
        'tala',
        'Orin’s ledger ink gleams clearly: "Set the East Mirror to 30°, lubricate the western copper wheel with beeswax, and crown the valley ridge."',
        'Memory: Studied Glass Ledger',
      );
      return;
    }
    setDialogue(
      state,
      'Tala',
      'tala',
      looks >= 2 ? hotspot.lookAgain : hotspot.lookFirst,
      state.memories.studied_glass_ledger ? 'Memory: Studied Glass Ledger' : null,
    );
    return;
  }

  if (hotspotId === 'glory_hole_kiln') {
    const looks = recordLook(state, hotspotId);
    if (hasItem(state, 'amber_blank') && hasItem(state, 'ash_flux')) {
      annealBlankInKiln(state, audio);
      return;
    }
    if (hasItem(state, 'amber_blank')) {
      setDialogue(state, 'Tala', 'tala', 'The amber blank needs olive-ash flux first so the cracks fuse clean—let’s check the cedar workbench.');
      return;
    }
    setDialogue(state, 'Tala', 'tala', looks >= 2 ? hotspot.lookAgain : hotspot.lookFirst);
    return;
  }

  if (hotspotId === 'sand_trough') {
    const looks = recordLook(state, hotspotId);
    if (hasItem(state, 'hot_prism')) {
      quenchHotPrism(state, 'sand', audio);
      return;
    }
    setDialogue(state, 'Tala', 'tala', looks >= 2 ? hotspot.lookAgain : hotspot.lookFirst);
    return;
  }

  // Terrace optics hotspots
  if (hotspotId === 'louver_wheel') {
    const looks = recordLook(state, hotspotId);
    if (!state.flags.louverOiled && hasItem(state, 'beeswax_seal')) {
      oilCopperLouver(state, audio);
      return;
    }
    setDialogue(
      state,
      'Tala',
      'tala',
      state.flags.louverOiled
        ? 'The copper louver wheel turns lightly on beeswaxed teeth, streaming sunset light onto the East Mirror!'
        : looks >= 2
          ? hotspot.lookAgain
          : hotspot.lookFirst,
    );
    return;
  }

  if (hotspotId === 'east_mirror') {
    recordLook(state, hotspotId);
    state.flags.eastMirrorAngle = (state.flags.eastMirrorAngle + 30) % 90;
    audio?.playChime();
    checkAndFinishSolstice(state, audio, `East Mirror clicks to ${state.flags.eastMirrorAngle}°${state.flags.eastMirrorAngle === 30 ? '—a sharp amber beam strikes the center solstice ring!' : '.'}`);
    return;
  }

  if (hotspotId === 'prism_socket') {
    const looks = recordLook(state, hotspotId);
    if (!state.flags.prismSeated && hasItem(state, 'sun_prism')) {
      seatSunPrism(state, audio);
      return;
    }
    setDialogue(
      state,
      'Tala',
      'tala',
      state.flags.prismSeated
        ? 'The Restored Sun-Prism glows inside the sandstone cradle, waiting to split the 30° beam toward the crown mirror.'
        : looks >= 2
          ? hotspot.lookAgain
          : hotspot.lookFirst,
    );
    return;
  }

  if (hotspotId === 'crown_mirror') {
    recordLook(state, hotspotId);
    if (!state.flags.louverOiled || !state.flags.prismSeated || state.flags.eastMirrorAngle !== 30) {
      setDialogue(
        state,
        'Tala',
        'tala',
        'The crown mirror turns easily, though no refracted beam reaches it yet—open the louver, seat the Sun-Prism, and aim the East Mirror at 30°.',
      );
      return;
    }
    state.flags.crownMirrorAligned = true;
    checkAndFinishSolstice(state, audio);
  }
}

export function executeItemUse(state, itemId, hotspot, audio) {
  const item = ITEM_DATA[itemId];
  if (!item) return;

  if (itemId === 'sluice_key' && hotspot.id === 'cistern_sluice') {
    state.selectedItem = null;
    executeHotspotInteraction(state, 'cistern_sluice', null, audio);
    return;
  }

  if ((itemId === 'amber_blank' || itemId === 'ash_flux') && hotspot.id === 'glory_hole_kiln') {
    state.selectedItem = null;
    executeHotspotInteraction(state, 'glory_hole_kiln', null, audio);
    return;
  }

  if (itemId === 'hot_prism' && hotspot.id === 'cistern_sluice') {
    state.selectedItem = null;
    quenchHotPrism(state, 'cistern', audio);
    return;
  }

  if (itemId === 'hot_prism' && hotspot.id === 'sand_trough') {
    state.selectedItem = null;
    quenchHotPrism(state, 'sand', audio);
    return;
  }

  if (itemId === 'beeswax_seal' && hotspot.id === 'louver_wheel') {
    state.selectedItem = null;
    oilCopperLouver(state, audio);
    return;
  }

  if (itemId === 'sun_prism' && hotspot.id === 'prism_socket') {
    state.selectedItem = null;
    seatSunPrism(state, audio);
    return;
  }

  if (itemId === 'sketchbook') {
    state.selectedItem = null;
    setDialogue(state, 'Tala', 'tala', item.description);
    return;
  }

  state.selectedItem = null;
  setDialogue(
    state,
    'Tala',
    'tala',
    `${item.name} doesn’t belong on the ${hotspot.name}—every glassmaking step has its own rhythm.`,
  );
}

function annealBlankInKiln(state, audio) {
  state.flags.blankAnnealed = true;
  removeItem(state, 'amber_blank');
  removeItem(state, 'ash_flux');
  addItem(state, 'hot_prism');
  audio?.playKiln();
  showToast(state, 'Annealed Molten Sun-Prism!');
  setDialogue(
    state,
    'Bram',
    'bram',
    'There it goes—the ash-flux melted every frost-line clean! Quick, quench that white-hot prism in my sand trough—or race down to Orin’s spring cistern!',
  );
}

function quenchHotPrism(state, method, audio) {
  state.flags.quenchMethod = method;
  state.flags.prismRestored = true;
  removeItem(state, 'hot_prism');
  addItem(state, 'sun_prism');
  if (method === 'cistern') {
    recordMemory(state, 'quenched_in_cistern');
    audio?.playWater();
    showToast(state, 'Restored Sun-Prism (Spring-Tempered)');
    setDialogue(
      state,
      'Tala',
      'tala',
      'Silver steam rises off the cobalt cistern! The Restored Sun-Prism rings like clear amber bell-glass.',
      'Memory: Cistern Quench',
    );
  } else {
    audio?.playPickup();
    showToast(state, 'Restored Sun-Prism (Sand-Tempered)');
    setDialogue(
      state,
      'Tala',
      'tala',
      'Pale silica sand hisses gently around the hot facets—the Restored Sun-Prism holds a deep honey glow!',
    );
  }
}

function oilCopperLouver(state, audio) {
  state.flags.louverOiled = true;
  audio?.playPickup();
  showToast(state, 'Copper Louver Unstuck');
  checkAndFinishSolstice(state, audio, 'Thyme-scented beeswax frees the copper wheel—western sunlight pours onto the terrace mirrors!');
}

function seatSunPrism(state, audio) {
  state.flags.prismSeated = true;
  removeItem(state, 'sun_prism');
  audio?.playPrismChord();
  showToast(state, 'Sun-Prism Seated');
  checkAndFinishSolstice(state, audio, 'The Restored Sun-Prism clicks neatly into the brass solstice cradle!');
}

function checkAndFinishSolstice(state, audio, fallbackLine) {
  if (isSolsticeComplete(state)) {
    state.flags.solsticeAwakened = true;
    state.ui.beamFlash = 1.0;
    state.ui.finaleOpen = true;
    state.tala.x = 495;
    state.tala.y = 512;
    state.tala.targetX = 495;
    state.tala.targetY = 512;
    state.tala.facing = 1;
    state.tala.walking = false;
    state.tala.pendingAction = null;
    audio?.playPrismChord();
    setDialogue(
      state,
      'Master Orin',
      'orin',
      state.memories.rang_wind_chimes
        ? 'The terrace glass sings in the exact pitch you woke from those courtyard chimes. The whole valley answers!'
        : 'Look at that amber arc crown the olive hills, Tala. Your hands made the mountain remember sunlight.',
      state.memories.quenched_in_cistern ? 'Orin remembers: Cistern Quench' : null,
    );
    return;
  }
  if (fallbackLine) {
    setDialogue(state, 'Tala', 'tala', fallbackLine);
  }
}

// Replays genuine puzzle & memory transitions cleanly for deterministic scene/milestone inspection.
export function applyPresetState(state, presetName) {
  if (!presetName) return;

  if (presetName === 'cover') {
    recordMemory(state, 'checked_sundial_first');
    recordLook(state, 'sundial_plinth');
    state.flags.spokenToOrin = true;
    state.flags.hasSluiceKey = true;
    addItem(state, 'sluice_key');
    state.tala.x = 342;
    state.tala.y = 516;
    state.tala.targetX = 342;
    state.tala.targetY = 516;
    state.tala.facing = -1;
    state.selectedItem = 'sluice_key';
    const d = getOrinDialogue(state);
    setDialogue(state, d.speaker, d.speakerId, d.text, d.memoryTag, d.choices);
    state.cursor.x = 462;
    state.cursor.y = 446;
    return;
  }

  if (presetName === 'furnace') {
    applyPresetState(state, 'cover');
    state.selectedItem = null;
    executeHotspotInteraction(state, 'cistern_sluice', null, null);
    visitScene(state, 'furnace');
    executeHotspotInteraction(state, 'ledger_bench', null, null);
    executeHotspotInteraction(state, 'ledger_bench', null, null);
    executeHotspotInteraction(state, 'glory_hole_kiln', null, null);
    visitScene(state, 'courtyard');
    executeHotspotInteraction(state, 'cistern_sluice', null, null);
    visitScene(state, 'furnace');
    state.tala.x = 640;
    state.tala.y = 518;
    state.tala.targetX = 640;
    state.tala.targetY = 518;
    state.tala.facing = -1;
    const bram = getBramDialogue(state);
    setDialogue(state, bram.speaker, bram.speakerId, bram.text, bram.memoryTag, null);
    state.cursor.x = 1146;
    state.cursor.y = 280;
    return;
  }

  if (presetName === 'terrace') {
    applyPresetState(state, 'furnace');
    visitScene(state, 'terrace');
    executeHotspotInteraction(state, 'louver_wheel', null, null);
    executeHotspotInteraction(state, 'prism_socket', null, null);
    executeHotspotInteraction(state, 'east_mirror', null, null);
    // Keep one item + give sketchbook visible (add a second polish tool or leave 2+ items? Wait: beeswax & sun_prism were used, so only sketchbook would remain if we don't keep a token—let's keep sketchbook & add a brass lens cloth or keep beeswax reusable!)
    state.tala.x = 740;
    state.tala.y = 518;
    state.tala.targetX = 740;
    state.tala.targetY = 518;
    state.tala.facing = 1;
    setDialogue(
      state,
      'Tala',
      'tala',
      'The East Mirror clicks to 30°—golden refracted light strikes the Restored Sun-Prism! Now align the Valley Crown Mirror.',
      'Memory: Studied Glass Ledger',
    );
    state.cursor.x = 902;
    state.cursor.y = 282;
    return;
  }

  if (presetName === 'finale') {
    applyPresetState(state, 'terrace');
    recordMemory(state, 'rang_wind_chimes');
    executeHotspotInteraction(state, 'crown_mirror', null, null);
    state.tala.x = 530;
    state.tala.y = 518;
    state.tala.targetX = 530;
    state.tala.targetY = 518;
    state.tala.facing = -1;
    state.cursor.x = 902;
    state.cursor.y = 282;
  }
}
