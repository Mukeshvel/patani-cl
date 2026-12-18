import { createArrayScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const START_VALS = [5, 2, 8, 3, 7, 1, 6, 4];
const VALUES = Object.fromEntries(START_VALS.map((v) => [`v${v}`, v]));
const makeRow = (...nums) => nums.map((n) => `v${n}`);
const SORTED_ROW = makeRow(1, 2, 3, 4, 5, 6, 7, 8);

const PSEUDOCODE = `
quick_sort(a):
    if a has fewer than two items: return
    p ← partition(a)
    quick_sort(everything before p)
    quick_sort(everything after p)

partition(a):
    pivot ← the last item
    i ← the first cell
    for each item before the pivot, at j:
        if it is smaller than the pivot:
            swap it into cell i, and move i along
    swap the pivot into cell i
    return i
`;

const makeFacts = (smaller, bigger, note) => ({
  rows: [
    { label: 'Pivot', value: 4, active: true },
    {
      label: 'Smaller, on its left',
      chips: smaller.length ? smaller.map((n) => ({ text: n })) : [{ text: 'none yet', tone: 'quiet' }],
    },
    {
      label: 'Bigger, on its right',
      chips: bigger.length ? bigger.map((n) => ({ text: n })) : [{ text: 'none yet', tone: 'quiet' }],
    },
  ],
  note,
});

export const quickSortLesson = {
  id: 'quick-sort',
  title: 'Quick Sort',
  createScene: (container) =>
    createArrayScene(container, { values: VALUES, cells: 8, markers: ['i', 'j'] }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Around the pivot')],
  steps: [
    {
      label: 'Pick a pivot',
      kind: 'Idea',
      body: [
        'Merge sort splits blindly and does its work when combining. <strong>Quick sort</strong> does the work first: it splits <em>by value</em>, so that no combining is needed.',
        'Choose one item as the <strong>pivot</strong>, here the last, 4. The aim is to get everything smaller to its left and everything bigger to its right.',
      ],
      state: {
        key: 'q1',
        row: makeRow(...START_VALS),
        found: ['v4'],
        say: { over: 7, text: 'the pivot' },
      },
      facts: makeFacts([], []),
      lines: [8],
    },
    {
      label: 'Smaller ones go left',
      kind: 'Partition',
      body: [
        'Scan along with j. Cell i marks where the next small item should go. 5 is bigger than the pivot: leave it. 2 is smaller: swap it into cell i, and move i along.',
      ],
      state: {
        key: 'q2',
        after: 'q1',
        row: makeRow(2, 5, 8, 3, 7, 1, 6, 4),
        script: [
          { look: ['v5'], mark: { i: 0, j: 0 }, note: '5 > 4: leave it' },
          { look: ['v2'], mark: { j: 1 }, note: '2 < 4: goes left' },
          { swap: ['v5', 'v2'] },
        ],
        marks: { i: 1, j: 1 },
        found: ['v4'],
        lit: ['v2'],
      },
      facts: makeFacts([2], [5]),
      lines: [9, 10, 11, 12],
    },
    {
      label: 'Keep scanning',
      kind: 'Partition',
      body: [
        '8 stays. 3 is small: swap it into cell i. 7 stays. 1 is small: swap. 6 stays.',
        'Everything before i is now smaller than the pivot, and everything from i up to the pivot is bigger. Neither side is sorted, and that is fine.',
      ],
      state: {
        key: 'q3',
        after: 'q2',
        row: makeRow(2, 3, 1, 5, 7, 8, 6, 4),
        script: [
          { look: ['v8'], mark: { j: 2 } },
          { look: ['v3'], mark: { j: 3 }, note: '3 < 4' },
          { swap: ['v5', 'v3'] },
          { look: ['v7'], mark: { i: 2, j: 4 } },
          { look: ['v1'], mark: { j: 5 }, note: '1 < 4' },
          { swap: ['v8', 'v1'] },
          { look: ['v6'], mark: { i: 3, j: 6 } },
        ],
        marks: { i: 3, j: 6 },
        found: ['v4'],
        lit: ['v2', 'v3', 'v1'],
      },
      facts: makeFacts([2, 3, 1], [5, 7, 8, 6]),
      lines: [10, 11, 12],
    },
    {
      label: 'The pivot drops into place',
      kind: 'Partition',
      body: [
        'Finally swap the pivot into cell i, between the two groups.',
        '4 is now exactly where it will be in the sorted row: three smaller items before it, four bigger after. It never moves again.',
      ],
      state: {
        key: 'q4',
        after: 'q3',
        row: makeRow(2, 3, 1, 4, 7, 8, 6, 5),
        script: [{ swap: ['v5', 'v4'] }],
        found: ['v4'],
        lit: ['v2', 'v3', 'v1'],
        bands: [[3, 3]],
        say: { over: 3, text: 'in its final place' },
      },
      facts: makeFacts([2, 3, 1], [7, 8, 6, 5]),
      lines: [13, 14],
    },
    {
      label: 'The same again, each side',
      kind: 'Recurse',
      body: [
        'Now sort the left group and the right group in the same way: pick a pivot, partition, repeat. Each partition puts one more item in its final place and leaves two smaller problems.',
        'When the pieces are down to one item, the whole row is sorted. Nothing has to be merged.',
      ],
      state: { key: 'q5', row: SORTED_ROW, found: SORTED_ROW, bands: [[0, 7]] },
      facts: makeFacts([1, 2, 3], [5, 6, 7, 8]),
      lines: [3, 4, 5],
    },
    {
      label: 'Fast, usually',
      kind: 'Cost',
      body: [
        'When the pivot lands near the middle, the row halves each time: log n levels of n work, like merge sort, but in place and with less copying. In practice it is often the fastest sort there is.',
        'When the pivot is always the smallest or biggest, one side is empty and nothing halves. On a row that is already sorted, “pick the last item” does exactly that.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n log n) on average, O(n²) at worst. Picking the pivot at random makes the worst case vanishingly unlikely.',
      },
      state: {
        key: 'q6',
        row: SORTED_ROW,
        found: SORTED_ROW,
        bands: [[0, 7]],
        say: { over: 3, text: 'sorted in place' },
      },
      facts: makeFacts([1, 2, 3], [5, 6, 7, 8], 'No second row was needed.'),
    },
  ],
};
