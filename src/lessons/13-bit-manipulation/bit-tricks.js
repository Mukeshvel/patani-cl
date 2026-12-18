import { createArrayScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const bitWeight = (idx) => 2 ** (7 - idx);
const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];
const VALUES = { hi: 1, lo: 1, eight: 1, four: 1, m8: 1, m2: 1, m1: 1 };
const frontSlots = (map) => WEIGHTS.map((w) => map[w] ?? null);
const maskBits = (...bits) => WEIGHTS.map((w) => (bits.includes(w) ? [`m${w}`] : []));
const bitChips = (n) =>
  [...n.toString(2).padStart(8, '0')].map((ch) => ({
    text: ch,
    tone: ch === '1' ? 'best' : 'quiet',
  }));

const PSEUDOCODE = `
double(x):
    return x << 1

halve(x):
    return x >> 1

count_ones(x):
    count ← 0
    while x is not 0:
        x ← x AND (x − 1)     // drops the lowest 1
        count ← count + 1
    return count

is_power_of_two(x):
    return x is not 0 and (x AND (x − 1)) = 0
`;

const makeFacts = (x, trick, gives, note) => ({
  rows: [
    { label: 'x', detail: `= ${x}`, chips: bitChips(x) },
    { label: 'Trick', value: trick },
    { label: 'Gives', value: gives, active: true },
  ],
  note,
});

export const bitTricksLesson = {
  id: 'bit-tricks',
  title: 'Bit Tricks',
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
      label: 'Every place is worth double',
      kind: 'Recap',
      body: [
        'This is 5: the 4 bit and the 1 bit. Each place in the row is worth twice the place to its right.',
        'So moving the bits along the row does arithmetic. The row behind is spare for now.',
      ],
      state: {
        key: 't1',
        row: frontSlots({ 4: 'hi', 1: 'lo' }),
        piles: maskBits(),
        say: { over: 5, text: '4 + 1 = 5' },
      },
      facts: makeFacts(5, '–', 5),
    },
    {
      label: 'Shift left to double',
      kind: 'Shift',
      body: [
        '<strong>x &lt;&lt; 1</strong> slides every bit one place to the left. Each lands on a place worth twice as much, so the whole number doubles: 10.',
        'Shifting k places multiplies by 2<sup>k</sup>.',
      ],
      state: {
        key: 't2',
        after: 't1',
        row: frontSlots({ 8: 'hi', 2: 'lo' }),
        piles: maskBits(),
        script: [[{ shift: 'hi' }, { shift: 'lo' }]],
        say: { over: 4, text: '8 + 2 = 10' },
      },
      facts: makeFacts(5, 'x << 1', 10),
      lines: [1, 2],
    },
    {
      label: 'Shift right to halve',
      kind: 'Shift',
      body: [
        '<strong>x &gt;&gt; 1</strong> slides everything back to the right. Every bit is worth half what it was: 10 becomes 5.',
      ],
      state: {
        key: 't3',
        after: 't2',
        row: frontSlots({ 4: 'hi', 1: 'lo' }),
        piles: maskBits(),
        script: [[{ shift: 'hi' }, { shift: 'lo' }]],
        say: { over: 5, text: '4 + 1 = 5' },
      },
      facts: makeFacts(10, 'x >> 1', 5),
      lines: [4, 5],
    },
    {
      label: 'What falls off the end',
      kind: 'Shift',
      body: [
        'Shift right once more. The 1 bit has nowhere to go, and is dropped. 5 becomes 2: halved, with the remainder thrown away.',
        'That last bit says whether a number is odd. <strong>x AND 1</strong> reads it, and is the quickest odd-or-even test there is.',
      ],
      state: {
        key: 't4',
        after: 't3',
        row: frontSlots({ 2: 'hi' }),
        piles: maskBits(),
        script: [{ shift: 'hi' }],
        say: { over: 6, text: '5 ÷ 2 = 2' },
      },
      facts: makeFacts(5, 'x >> 1', 2, 'The remainder, 1, is lost.'),
      lines: [4, 5],
    },
    {
      label: 'One less than a number',
      kind: 'Trick',
      body: [
        'A new number: 12, which is 8 + 4. Behind it stands 12 − 1 = 11.',
        'Subtracting 1 always does the same thing to the bits. The lowest 1 goes off, and every 0 below it comes on. Everything above stays as it was.',
      ],
      state: {
        key: 't5',
        row: frontSlots({ 8: 'eight', 4: 'four' }),
        piles: maskBits(8, 2, 1),
        lit: ['four', 'm2', 'm1'],
        say: { over: 5, text: 'the lowest 1' },
      },
      facts: makeFacts(12, 'x − 1', 11),
    },
    {
      label: 'AND them, and the lowest 1 is gone',
      kind: 'Trick',
      body: [
        'Now <strong>x AND (x − 1)</strong>. Above the lowest 1 the two rows match, so those bits survive. From the lowest 1 down they never both have a block.',
        'Exactly one bit disappears: 12 becomes 8.',
      ],
      state: {
        key: 't6',
        row: frontSlots({ 8: 'eight' }),
        piles: maskBits(8, 2, 1),
        found: ['eight', 'm8'],
        say: { over: 4, text: '12 AND 11 = 8' },
      },
      facts: makeFacts(12, 'x AND (x − 1)', 8),
      lines: [10],
    },
    {
      label: 'Two things that buys',
      kind: 'Result',
      body: [
        'To count the 1s in a number, keep knocking off the lowest until nothing is left. The loop runs once per 1, not once per bit.',
        'A power of two has exactly one bit on. So x is a power of two when knocking that bit off leaves 0, as it would here.',
      ],
      note: {
        title: 'Good to know',
        text: 'Compilers already turn × 2 and ÷ 2 into shifts. Write the arithmetic you mean, and keep these for when bits are the point.',
      },
      state: { key: 't7', row: frontSlots({ 8: 'eight' }), piles: maskBits() },
      facts: makeFacts(8, 'x AND (x − 1)', 0, 'So 8 is a power of two.'),
      lines: [7, 8, 9, 10, 11, 12, 14, 15],
    },
  ],
};
