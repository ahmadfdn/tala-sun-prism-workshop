// Cross-scene NPC Memory System: records Tala's choices and reflects them in Orin & Bram's dialogue.

export const MEMORY_CATALOG = [
  {
    id: 'checked_sundial_first',
    title: 'Measured the Sundial',
    summary: 'Checked the courtyard shadow drift before consulting Master Orin.',
  },
  {
    id: 'rang_wind_chimes',
    title: 'Woke the Brass Chimes',
    summary: 'Sounded the hanging courtyard chimes for solstice pitch.',
  },
  {
    id: 'quenched_in_cistern',
    title: 'Courtyard Cistern Quench',
    summary: 'Tempered the molten Sun-Prism in cold spring water instead of dry sand.',
  },
  {
    id: 'studied_glass_ledger',
    title: 'Studied the Glass Ledger',
    summary: 'Re-read Orin’s furnace notes to uncover the 30° solstice angle.',
  },
];

export function recordMemory(state, memoryId) {
  if (!(memoryId in state.memories)) return false;
  if (state.memories[memoryId]) return false;
  state.memories[memoryId] = true;
  return true;
}

export function hasMemory(state, memoryId) {
  return Boolean(state.memories[memoryId]);
}

export function getMemoryList(state) {
  return MEMORY_CATALOG.map((entry) => ({
    ...entry,
    unlocked: Boolean(state.memories[entry.id]),
  }));
}

export function getOrinDialogue(state) {
  const f = state.flags;
  if (f.solsticeAwakened) {
    return {
      speaker: 'Master Orin',
      speakerId: 'orin',
      memoryTag: hasMemory(state, 'rang_wind_chimes') ? 'Orin remembers: Brass Chimes' : null,
      text: hasMemory(state, 'rang_wind_chimes')
        ? 'The terrace glass sings in the exact pitch you woke from those courtyard chimes. The whole valley answers!'
        : 'Look at that amber arc crown the olive hills, Tala. Your hands made the mountain remember sunlight.',
      choices: null,
    };
  }

  if (!f.hasSluiceKey) {
    if (hasMemory(state, 'checked_sundial_first')) {
      return {
        speaker: 'Master Orin',
        speakerId: 'orin',
        memoryTag: 'Orin remembers: Checked Sun-Dial',
        text: 'I saw you reading the sundial shadow before coming to ask—good eyes, Tala! Take the brass sluice key; last year’s amber blank sleeps behind the cistern grate.',
        choices: [
          { id: 'orin_accept_key', label: 'Take Brass Sluice Key' },
          { id: 'orin_ask_terrace', label: 'Ask about the Terrace lens' },
        ],
      };
    }
    return {
      speaker: 'Master Orin',
      speakerId: 'orin',
      memoryTag: hasMemory(state, 'rang_wind_chimes') ? 'Orin remembers: Brass Chimes' : null,
      text: hasMemory(state, 'rang_wind_chimes')
        ? 'Those chimes still hum in my ears. If we’re to relight the valley lens before sunset, start at the cistern grate—here, take my sluice key.'
        : 'Sunset won’t wait for us, Tala. My spare amber blank slipped behind the cistern grate—shall I pass you the sluice key?',
      choices: [
        { id: 'orin_accept_key', label: 'Take Brass Sluice Key' },
        { id: 'orin_ask_terrace', label: 'Ask about the Terrace lens' },
      ],
    };
  }

  if (f.blankAnnealed && !f.prismRestored) {
    return {
      speaker: 'Master Orin',
      speakerId: 'orin',
      memoryTag: hasMemory(state, 'checked_sundial_first') ? 'Orin remembers: Checked Sun-Dial' : null,
      text: 'Careful—that prism’s still glowing hot from Bram’s glory-hole! Plunge it into my cold spring cistern for crystal clarity, or quench it in dry sand upstairs.',
      choices: null,
    };
  }

  if (f.prismRestored && !f.solsticeAwakened) {
    return {
      speaker: 'Master Orin',
      speakerId: 'orin',
      memoryTag: hasMemory(state, 'quenched_in_cistern') ? 'Orin remembers: Cistern Quench' : null,
      text: hasMemory(state, 'quenched_in_cistern')
        ? 'That spring-water quench turned the glass pure honey! Carry the Sun-Prism up through the furnace stairs to the Valley Terrace.'
        : 'The prism holds true! Carry it through Bram’s hall and up the steps to the Valley Terrace before dusk settles.',
      choices: null,
    };
  }

  return {
    speaker: 'Master Orin',
    speakerId: 'orin',
    memoryTag: hasMemory(state, 'checked_sundial_first') ? 'Orin remembers: Checked Sun-Dial' : null,
    text: 'Unlock the cistern grate for the amber blank, then meet Bram at the glory-hole kiln with olive-ash flux.',
    choices: null,
  };
}

export function getBramDialogue(state) {
  const f = state.flags;

  if (f.prismRestored && hasMemory(state, 'quenched_in_cistern')) {
    return {
      speaker: 'Bram',
      speakerId: 'bram',
      memoryTag: 'Bram remembers: Cistern Quench',
      text: 'Steam on your cuffs—you quenched it in Orin’s fountain! Not a single craze in the facets. Carry it up to the terrace!',
      choices: [
        { id: 'bram_angle_tip', label: 'Ask about mirror angles' },
        { id: 'bram_thanks', label: 'Head up to the Terrace' },
      ],
    };
  }

  if (f.prismRestored && f.quenchMethod === 'sand') {
    return {
      speaker: 'Bram',
      speakerId: 'bram',
      memoryTag: null,
      text: 'Silica sand cooled it evenly—a smoky, warm amber grain! Take it up the eastern steps and seat it in the solstice cradle.',
      choices: [
        { id: 'bram_angle_tip', label: 'Ask about mirror angles' },
      ],
    };
  }

  if (f.blankAnnealed && !f.prismRestored) {
    return {
      speaker: 'Bram',
      speakerId: 'bram',
      memoryTag: null,
      text: 'White-hot and clean! Cool it in my oak sand trough beside the stairs—or race downstairs to Orin’s spring cistern if you dare.',
      choices: null,
    };
  }

  if (hasMemory(state, 'studied_glass_ledger')) {
    return {
      speaker: 'Bram',
      speakerId: 'bram',
      memoryTag: 'Bram remembers: Glass Ledger',
      text: 'Checking the old flux ratios in Orin’s ledger first? Smart. Scoop olive-ash from the ceramic bowl, then feed both ash and blank into the glory-hole.',
      choices: null,
    };
  }

  return {
    speaker: 'Bram',
    speakerId: 'bram',
    memoryTag: hasMemory(state, 'checked_sundial_first') ? 'Bram remembers: Courtyard Shadow' : null,
    text: 'The glory-hole is roaring at annealing heat, Tala. Bring me the amber blank from the cistern and a pinch of olive-ash flux from the bench.',
    choices: [
      { id: 'bram_flux_hint', label: 'Where is the olive-ash flux?' },
      { id: 'bram_angle_tip', label: 'What of the terrace mirrors?' },
    ],
  };
}

export function buildPersonalizedEpilogue(state) {
  const parts = [];
  if (hasMemory(state, 'quenched_in_cistern')) {
    parts.push('spring-water tempering gave the sunbeam flawless crystal clarity');
  } else {
    parts.push('silica-sand annealing cast a smoky amber warmth across the ridge');
  }
  if (hasMemory(state, 'checked_sundial_first')) {
    parts.push('your early reading of the courtyard sundial earned Orin’s trust');
  }
  if (hasMemory(state, 'studied_glass_ledger')) {
    parts.push('the old ledger’s 30° solstice split held true');
  }
  if (hasMemory(state, 'rang_wind_chimes')) {
    parts.push('the brass wind-chimes still hummed along the valley wind');
  }
  const summary = parts.join('; ');
  return summary.charAt(0).toUpperCase() + summary.slice(1) + '.';
}
