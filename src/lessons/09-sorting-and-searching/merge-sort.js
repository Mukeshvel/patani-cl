import { createArrayScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const START_VALS = [5, 2, 8, 3, 7, 1, 6, 4];
const VALUES = Object.fromEntries(START_VALS.map((v) => [`v${v}`, v]));
const makeRow = (...nums) => nums.map((n) => (n ? `v${n}` : null));
const makePiles = (count) => Array.from({ length: count }, (_, i) => [`v${i + 1}`]);
const HALF_BANDS = [
  [0, 3],
  [4, 7],
];

const PSEUDOCODE = `
merge_sort(a):
    if a has fewer than two items: return a
    left ← merge_sort(the first half)
    right ← merge_sort(the second half)
    return merge(left, right)

merge(left, right):
    while both have items:
        move the smaller of their front items to the output
    move whatever is left over to the output
`;

const makeFacts = (moved, note) => ({
  rows: [
    { label: 'Moved to the output', detail: 'of 8', value: moved, meter: moved / 8, active: true },
    { label: 'Levels of halving', detail: '8 → 4 → 2 → 1', value: 3 },
    { label: 'Moves per level', value: 8 },
  ],
  note,
});

export const mergeSortLesson = {
  id: 'merge-sort',
  title: 'Merge Sort',
  createScene: (container) =>
    createArrayScene(container, { values: VALUES, cells: 8, behind: { cells: 8 } }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The work')],
  steps: [
    {
      label: 'Divide and conquer',
      kind: 'Idea',
      body: [
        'The simple sorts take about n² steps. <strong>Merge sort</strong> does much better, with an idea borrowed from recursion: a big sorting problem is two smaller sorting problems.',
        'Sort the left half. Sort the right half. Then combine two sorted halves into one, which turns out to be easy.',
      ],
      state: { key: 'm1', row: makeRow(...START_VALS) },
      facts: makeFacts(0),
    },
    {
      label: 'Split in half',
      kind: 'Divide',
      body: [
        'Cut the row down the middle. Nothing is compared and nothing moves: the split is just two index ranges.',
        'Each half is a smaller copy of the original problem.',
      ],
      state: { key: 'm2', row: makeRow(...START_VALS), bands: HALF_BANDS },
      facts: makeFacts(0),
      lines: [3, 4],
    },
    {
      label: 'Sort each half the same way',
      kind: 'Recurse',
      body: [
        'Each half is sorted by merge sort itself: split again, and again, until the pieces are one item long. A single item is already sorted. That is the base case.',
        'Trust the recursion for now. What comes back is two sorted halves: 2 3 5 8 and 1 4 6 7.',
      ],
      state: { key: 'm3', row: makeRow(2, 3, 5, 8, 1, 4, 6, 7), bands: HALF_BANDS },
      facts: makeFacts(0, 'Each half is in order. The whole row is not.'),
      lines: [2, 3, 4],
    },
    {
      label: 'Merge: compare the fronts',
      kind: 'Merge',
      body: [
        'Now the real work. The smallest item overall must be at the front of one half or the other, so compare just those two: 1 beats 2. Move it to the output.',
        'Again: 2 against 4. Each move takes one comparison.',
      ],
      state: {
        key: 'm4',
        after: 'm3',
        row: makeRow(0, 3, 5, 8, 0, 4, 6, 7),
        piles: makePiles(2),
        script: [
          { look: ['v2', 'v1'], note: '1 < 2' },
          { hop: 'v1' },
          { look: ['v2', 'v4'], note: '2 < 4' },
          { hop: 'v2' },
        ],
        bands: HALF_BANDS,
      },
      facts: makeFacts(2),
      lines: [8, 9],
    },
    {
      label: 'Keep taking the smaller',
      kind: 'Merge',
      body: [
        '3, then 4, then 5, 6 and 7. Every time, only the two front items are looked at, because each half is already in order.',
        'The second half has run out.',
      ],
      state: {
        key: 'm5',
        after: 'm4',
        row: makeRow(0, 0, 0, 8, 0, 0, 0, 0),
        piles: makePiles(7),
        script: [
          { hop: 'v3' },
          { hop: 'v4' },
          { hop: 'v5' },
          { hop: 'v6' },
          { hop: 'v7' },
        ],
        bands: HALF_BANDS,
      },
      facts: makeFacts(7),
      lines: [8, 9],
    },
    {
      label: 'n log n',
      kind: 'Result',
      body: [
        'With one half empty, whatever is left in the other goes straight across. Eight items merged with eight moves.',
        'Every level of splitting needs one such pass over all n items, and halving 8 down to 1 takes 3 levels: log₂ n of them. So the whole sort is n × log n, on any input.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n log n) always. The price is the second row: O(n) extra space.',
      },
      state: {
        key: 'm6',
        after: 'm5',
        row: makeRow(0, 0, 0, 0, 0, 0, 0, 0),
        piles: makePiles(8),
        script: [{ hop: 'v8' }],
        found: START_VALS.map((v) => `v${v}`),
      },
      facts: makeFacts(8, 'For a million items: 20 levels, not a million passes.'),
      lines: [10],
    },
  ],
};
