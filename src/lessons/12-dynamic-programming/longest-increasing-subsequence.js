import { createGridScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const NUMS = [3, 1, 4, 2, 5];
const LONGEST = [1, 1, 2, 2, 3];
const lisValues = (count) =>
  Object.fromEntries([
    ...NUMS.map((v, i) => [`1,${i}`, v]),
    ...LONGEST.slice(0, count).map((v, i) => [`0,${i}`, v]),
  ]);

const PSEUDOCODE = `
longest_rising(a):
    for i from the first cell to the last:
        longest[i] ← 1
        for each j before i:
            if a[j] < a[i]:
                longest[i] ← the larger of
                    longest[i] and longest[j] + 1
    return the largest value in longest
`;

const makeFacts = (filled, best, note) => ({
  rows: [
    { label: 'The numbers', chips: NUMS.map((n) => ({ text: n })) },
    { label: 'Cells filled', detail: 'of 5', value: filled, meter: filled / 5 },
    { label: 'Longest so far', value: best, active: true },
  ],
  note,
});

export const longestIncreasingSubsequenceLesson = {
  id: 'longest-increasing-subsequence',
  title: 'Longest Increasing Subsequence',
  createScene: (container) =>
    createGridScene(container, {
      rows: 2,
      cols: 5,
      across: ['0', '1', '2', '3', '4'],
      down: ['longest', 'number'],
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Progress')],
  steps: [
    {
      label: 'Rising, with gaps allowed',
      kind: 'Problem',
      body: [
        'Pick numbers from this row, left to right, so that each is bigger than the one before. You may skip as many as you like. How long can the run be?',
        '3, 4, 5 is one such run. Trying every possible selection means 2ⁿ of them.',
      ],
      state: { values: lisValues(0) },
      facts: makeFacts(0, '–'),
    },
    {
      label: 'The best run ending here',
      kind: 'Idea',
      body: [
        'Ask a smaller question of each cell: what is the longest rising run that <strong>ends at this number</strong>?',
        'For 3 it is just itself: 1. For 1 there is nothing smaller before it to follow, so also 1.',
      ],
      state: {
        values: lisValues(2),
        found: ['0,1'],
        say: { at: '0,1', text: 'nothing smaller before' },
      },
      facts: makeFacts(2, 1),
      lines: [2, 3],
    },
    {
      label: 'Follow something smaller',
      kind: 'Step',
      body: [
        '4 can come after any smaller number to its left. Both 3 and 1 are smaller, and each ends a run of length 1.',
        'Follow either one and the run is 1 + 1 = 2.',
      ],
      state: {
        values: lisValues(3),
        lit: ['0,0', '0,1'],
        found: ['0,2'],
        say: { at: '0,2', text: '1 + 1 = 2' },
      },
      facts: makeFacts(3, 2),
      lines: [4, 5, 6, 7],
    },
    {
      label: 'Only the smaller ones count',
      kind: 'Step',
      body: [
        '2 cannot follow 3 or 4: they are bigger. It can follow 1, which gives 1 + 1 = 2.',
      ],
      state: {
        values: lisValues(4),
        lit: ['0,1'],
        dim: ['0,0', '0,2', '1,0', '1,2'],
        found: ['0,3'],
        say: { at: '0,3', text: 'after 1 only' },
      },
      facts: makeFacts(4, 2),
      lines: [5],
    },
    {
      label: 'Take the best of them',
      kind: 'Step',
      body: [
        '5 is bigger than everything before it, so it can follow any of them. The best runs to follow are the two of length 2.',
        '2 + 1 = 3.',
      ],
      state: {
        values: lisValues(5),
        lit: ['0,2', '0,3'],
        found: ['0,4'],
        say: { at: '0,4', text: '2 + 1 = 3' },
      },
      facts: makeFacts(5, 3),
      lines: [6, 7],
    },
    {
      label: 'The biggest number in the row',
      kind: 'Result',
      body: [
        'The answer is the largest value in the back row: 3. It need not be in the last cell.',
        'One such run is 3, 4, 5. Each cell looked back at every cell before it: two loops, one inside the other.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n²) like this. A cleverer version with binary search gets it down to O(n log n).',
      },
      state: {
        values: lisValues(5),
        found: ['1,0', '1,2', '1,4', '0,4'],
        dim: ['1,1', '1,3', '0,1', '0,3'],
      },
      facts: makeFacts(5, 3, 'One longest run: 3, 4, 5.'),
      lines: [8],
    },
  ],
};
