import { createArrayScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const bitWeight = (idx) => 2 ** (7 - idx);
const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];
const VALUES = Object.fromEntries([
  ...[64, 32, 8, 4, 2, 1].map((w) => [`x${w}`, 1]),
  ...WEIGHTS.map((w) => [`m${w}`, 1]),
]);
const frontBits = (...bits) => WEIGHTS.map((w) => (bits.includes(w) ? `x${w}` : null));
const maskBits = (...bits) => WEIGHTS.map((w) => (bits.includes(w) ? [`m${w}`] : []));
const bitChips = (n) =>
  [...n.toString(2).padStart(8, '0')].map((ch) => ({
    text: ch,
    tone: ch === '1' ? 'best' : 'quiet',
  }));

const PSEUDOCODE = `
test(x, k):
    mask ← only bit k switched on
    return (x AND mask) is not 0

set(x, k):
    return x OR mask

clear(x, k):
    return x AND (NOT mask)

toggle(x, k):
    return x XOR mask
`;

const makeFacts = (x, mask, op, result, note, isNotMask = false) => ({
  rows: [
    { label: 'x', detail: `= ${x}`, chips: bitChips(x) },
    {
      label: 'mask',
      detail: mask === null ? '' : isNotMask ? `= NOT ${255 - mask}` : `= ${mask}`,
      chips: mask === null ? [{ text: 'none', tone: 'quiet' }] : bitChips(mask),
    },
    { label: 'Operation', value: op },
    { label: 'Result', value: result, active: true },
  ],
  note,
});

export const bitsAndMasksLesson = {
  id: 'bits-and-masks',
  title: 'Bits & Masks',
  createScene: (container) =>
    createArrayScene(container, {
      values: VALUES,
      cells: 8,
      face: bitWeight,
      behind: { cells: 8, face: bitWeight },
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The byte')],
  steps: [
    {
      label: 'A number is a row of switches',
      kind: 'Concept',
      body: [
        'Inside the machine every number is a row of <strong>bits</strong>: switches that are on or off. Each is worth twice the one to its right: 1, 2, 4, 8 and so on.',
        'A block means the bit is on. Here that is 32, 8, 4 and 1, so this byte holds 45. The empty row behind is for a second number.',
      ],
      state: {
        key: 'b1',
        row: frontBits(32, 8, 4, 1),
        piles: maskBits(),
        say: { over: 2, text: '32 + 8 + 4 + 1 = 45' },
      },
      facts: makeFacts(45, null, '–', 45),
    },
    {
      label: 'A mask points at one bit',
      kind: 'Test',
      body: [
        'To ask about a single bit, make a second number with only that bit on: a <strong>mask</strong>.',
        '<strong>AND</strong> keeps a bit only where both rows have one. The 8 bit is on in both, so something survives: the bit is set.',
      ],
      state: {
        key: 'b2',
        row: frontBits(32, 8, 4, 1),
        piles: maskBits(8),
        found: ['x8', 'm8'],
        say: { over: 4, text: 'on in both' },
      },
      facts: makeFacts(45, 8, 'x AND mask', 'not 0: the bit is on'),
      lines: [1, 2, 3],
    },
    {
      label: 'OR switches a bit on',
      kind: 'Set',
      body: [
        'Now a mask with only the 64 bit. <strong>OR</strong> gives a 1 wherever either row has one.',
        'The 64 bit comes on and nothing else is touched. 45 becomes 109.',
      ],
      state: {
        key: 'b3',
        row: frontBits(64, 32, 8, 4, 1),
        piles: maskBits(64),
        lit: ['x64', 'm64'],
        say: { over: 1, text: '45 + 64 = 109' },
      },
      facts: makeFacts(45, 64, 'x OR mask', 109),
      lines: [5, 6],
    },
    {
      label: 'AND with the opposite switches it off',
      kind: 'Clear',
      body: [
        'To switch the 4 bit off, the mask is turned inside out: every bit on <em>except</em> the 4. Then AND.',
        'Every block in front has one behind it apart from the 4, so that is the only one to go. 109 becomes 105.',
      ],
      state: {
        key: 'b4',
        row: frontBits(64, 32, 8, 1),
        piles: maskBits(128, 64, 32, 16, 8, 2, 1),
        say: { over: 5, text: '109 − 4 = 105' },
      },
      facts: makeFacts(109, 251, 'x AND mask', 105, undefined, true),
      lines: [8, 9],
    },
    {
      label: 'XOR flips',
      kind: 'Toggle',
      body: [
        '<strong>XOR</strong> gives a 1 where the two rows differ. Wherever the mask has a 1, the bit in front turns over.',
        'This mask has the 2 and the 1. The 2 bit comes on, the 1 bit goes off. 105 becomes 106.',
      ],
      state: {
        key: 'b5',
        row: frontBits(64, 32, 8, 2),
        piles: maskBits(2, 1),
        lit: ['x2', 'm2', 'm1'],
        say: { over: 6, text: 'both flipped' },
      },
      facts: makeFacts(105, 3, 'x XOR mask', 106),
      lines: [11, 12],
    },
    {
      label: 'Eight answers in a byte',
      kind: 'Result',
      body: [
        'Each of these is a single machine instruction, and takes the same time whatever the number.',
        'That makes bits ideal for flags: file permissions, feature switches, which keys are held down. One 64-bit number holds sixty-four yes-or-no answers.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1) for every operation here.',
      },
      state: { key: 'b6', row: frontBits(64, 32, 8, 2), piles: maskBits() },
      facts: makeFacts(106, null, '–', 106),
    },
  ],
};
