import { createTreeScene } from '../../engine/tree.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const LABELS = { a: 'A', b: 'B', c: 'C', d: 'D', two: '2', five: '5', all: '13' };
const COUNTS = { a: 8, b: 3, c: 1, d: 1 };
const SPREAD = [220, 110, 96.25];
const TREE_INIT = { a: 'LL', b: 'LR', c: 'RL', d: 'RR' };
const TREE_STEP_1 = { ...TREE_INIT, two: 'R' };
const TREE_STEP_2 = { a: 'LL', five: 'R', b: 'RL', two: 'RR', c: 'RRL', d: 'RRR' };
const TREE_FINAL = { ...TREE_STEP_2, all: '', a: 'L' };
const CODES = { a: '0', b: '10', c: '110', d: '111' };

const PSEUDOCODE = `
huffman(letters):
    put every letter in a min-heap, by count
    while the heap holds more than one node:
        a ← pop the smallest
        b ← pop the smallest
        push a new node worth a + b,
            with a and b as its children
    return the last node          // the root

code(letter):
    walk from the root down to the letter:
        going left adds a 0, going right a 1
`;

const makeFacts = (codes, bits, note) => ({
  rows: [
    ...['A', 'B', 'C', 'D'].map((ch, idx) => ({
      label: ch,
      detail: `appears ${[8, 3, 1, 1][idx]}×`,
      value: codes ? codes[idx] : '–',
    })),
    { label: 'Bits for the message', value: bits, active: true },
  ],
  note,
});

export const huffmanCodingLesson = {
  id: 'huffman-coding',
  title: 'Huffman Coding',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: SPREAD }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The codes')],
  steps: [
    {
      label: 'Short codes for common letters',
      kind: 'Problem',
      body: [
        'A message of 13 letters uses only four: A eight times, B three times, C and D once each. Giving every letter a 2-bit code takes 26 bits.',
        'It would be shorter if A, which is most of the message, had a 1-bit code. The price is longer codes for the rare letters. <strong>Huffman coding</strong> finds the best trade.',
      ],
      state: { tree: TREE_INIT, marks: COUNTS },
      facts: makeFacts(['00', '01', '10', '11'], 26, 'Two bits each.'),
    },
    {
      label: 'Join the two rarest',
      kind: 'Step',
      body: [
        'Find the two smallest counts: C and D, 1 each. Hang them from a new node worth their sum, 2.',
        'From now on that pair is treated as a single item that appears twice.',
      ],
      state: {
        tree: TREE_STEP_1,
        marks: COUNTS,
        lit: ['c', 'd'],
        found: ['two'],
        say: { at: 'two', text: '1 + 1 = 2' },
      },
      facts: makeFacts(null, '–'),
      lines: [4, 5, 6, 7],
    },
    {
      label: 'And again',
      kind: 'Step',
      body: [
        'Three items are left: A at 8, B at 3 and the pair at 2. The two smallest are B and the pair. Join them under a node worth 5.',
        'C and D have just sunk a level deeper. Every time something is joined, everything under it gets one bit longer.',
      ],
      state: {
        tree: TREE_STEP_2,
        marks: COUNTS,
        lit: ['b', 'two'],
        found: ['five'],
        say: { at: 'five', text: '3 + 2 = 5' },
      },
      facts: makeFacts(null, '–'),
      lines: [3, 4, 5, 6, 7],
    },
    {
      label: 'Until one tree is left',
      kind: 'Step',
      body: [
        'Two items left, A at 8 and the node at 5. Join them: 13, the length of the whole message. That node is the root.',
        'A was never one of the two smallest, so it was joined last and sits right under the root.',
      ],
      state: { tree: TREE_FINAL, marks: COUNTS, lit: ['a', 'five'], found: ['all'] },
      facts: makeFacts(null, '–'),
      lines: [8],
    },
    {
      label: 'Read the codes off the branches',
      kind: 'Result',
      body: [
        'Going left is a 0 and going right is a 1. A letter’s code is the path to it from the root.',
        'A is 0. B is 10. C is 110 and D is 111. The message takes 8 × 1 + 3 × 2 + 1 × 3 + 1 × 3 = 20 bits, down from 26.',
      ],
      state: { tree: TREE_FINAL, marks: CODES, found: ['a', 'b', 'c', 'd'] },
      facts: makeFacts(['0', '10', '110', '111'], 20, 'Six bits saved on thirteen letters.'),
      lines: [10, 11, 12],
    },
    {
      label: 'No commas needed',
      kind: 'Decoding',
      body: [
        'Letters only ever sit at the ends of branches, so no code is the beginning of another. To decode, start at the root and follow the bits until you land on a letter: 1, 1, 0 is C. Then start again at the root.',
        'Always joining the two rarest is a greedy rule, and here greedy is provably the best possible.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n log n) with a min-heap. It is the last stage of ZIP, JPEG and MP3.',
      },
      state: {
        tree: TREE_FINAL,
        marks: CODES,
        walk: ['all', 'five', 'two', 'c'],
        found: ['c'],
      },
      facts: makeFacts(['0', '10', '110', '111'], 20),
    },
  ],
};
