import { createArrayScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const START_VALS = [5, 2, 8, 3, 7, 1, 6, 4];
const VALUES = Object.fromEntries(START_VALS.map((v) => [`v${v}`, v]));
const makeRow = (...nums) => nums.map((n) => `v${n}`);

const PSEUDOCODE = `
select(a, k):
    p ← partition(a)        // as in quick sort
    if p = k: return a[p]
    if k < p:
        return select(the part before p, k)
    return select(the part after p, k)
`;

const makeFacts = (pivotCell, stillSearching, lookedAt, note) => ({
  rows: [
    { label: 'Looking for', detail: 'the 2nd smallest', value: 'cell 1' },
    { label: 'Pivot landed in', value: pivotCell },
    { label: 'Still searching', value: stillSearching, active: true },
    { label: 'Items looked at', value: lookedAt },
  ],
  note,
});

export const quickselectLesson = {
  id: 'quickselect',
  title: 'Quickselect',
  createScene: (container) => createArrayScene(container, { values: VALUES, cells: 8 }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The search')],
  steps: [
    {
      label: 'One item, not the whole order',
      kind: 'Problem',
      body: [
        'Which is the 2nd smallest of these? Or the median? You could sort the row and read off the cell, but that does far more work than the question asks for.',
        'In a sorted row the 2nd smallest sits in cell 1. The only thing that matters is what ends up in that one cell.',
      ],
      state: {
        key: 's1',
        row: makeRow(...START_VALS),
        bands: [[1, 1]],
        say: { over: 1, text: 'what belongs here?' },
      },
      facts: makeFacts('–', 'cells 0 to 7', 0),
    },
    {
      label: 'Partition once',
      kind: 'Step',
      body: [
        'Do one quick sort partition around the last item, 4. Smaller items go to its left, bigger to its right, and 4 drops into cell 3.',
        'That is 4’s final cell. So 4 is the 4th smallest, without anything having been sorted.',
      ],
      state: {
        key: 's2',
        after: 's1',
        row: makeRow(2, 3, 1, 4, 7, 8, 6, 5),
        script: [
          { swap: ['v5', 'v2'] },
          { swap: ['v5', 'v3'] },
          { swap: ['v8', 'v1'] },
          { swap: ['v5', 'v4'] },
        ],
        found: ['v4'],
        say: { over: 3, text: 'the 4th smallest' },
      },
      facts: makeFacts('cell 3', 'cells 0 to 7', 8),
      lines: [2],
    },
    {
      label: 'Throw one side away',
      kind: 'Step',
      body: [
        'Cell 1 is to the left of cell 3. So the answer is one of the three items on the left.',
        'Quick sort would now sort <em>both</em> sides. Quickselect drops the right side for good: five items it will never look at again.',
      ],
      state: {
        key: 's3',
        row: makeRow(2, 3, 1, 4, 7, 8, 6, 5),
        dim: ['v4', 'v7', 'v8', 'v6', 'v5'],
        bands: [[0, 2]],
        say: { over: 1, text: 'it is in here' },
      },
      facts: makeFacts('cell 3', 'cells 0 to 2', 8),
      lines: [4, 5],
    },
    {
      label: 'Partition what is left',
      kind: 'Step',
      body: [
        'Same again on those three, around the last one, 1. Nothing is smaller, so 1 swaps into cell 0.',
        'Cell 1 is to its right this time. Two items left.',
      ],
      state: {
        key: 's4',
        after: 's3',
        row: makeRow(1, 3, 2, 4, 7, 8, 6, 5),
        script: [{ swap: ['v2', 'v1'] }],
        found: ['v1'],
        dim: ['v4', 'v7', 'v8', 'v6', 'v5'],
        bands: [[1, 2]],
      },
      facts: makeFacts('cell 0', 'cells 1 to 2', 11),
      lines: [2, 6],
    },
    {
      label: 'The pivot lands on the cell',
      kind: 'Found',
      body: [
        'Partition the last two around 2. It swaps into cell 1: exactly the cell being asked about.',
        'The 2nd smallest is 2. The right side of the row is still a jumble, and it does not matter.',
      ],
      state: {
        key: 's5',
        after: 's4',
        row: makeRow(1, 2, 3, 4, 7, 8, 6, 5),
        script: [{ swap: ['v3', 'v2'] }],
        found: ['v2'],
        dim: ['v1', 'v3', 'v4', 'v7', 'v8', 'v6', 'v5'],
        bands: [[1, 1]],
        say: { over: 1, text: '2nd smallest' },
      },
      facts: makeFacts('cell 1', 'found', 13),
      lines: [3],
    },
    {
      label: 'Half the work each time',
      kind: 'Result',
      body: [
        'Each round looks only at what survived the last: 8 items, then 3, then 2. On average the pile halves, and n + n/2 + n/4 + … never reaches 2n.',
        'Like quick sort, a run of bad pivots makes it slow. Picking the pivot at random makes that very unlikely.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) on average, against O(n log n) to sort first. O(n²) at worst.',
      },
      state: {
        key: 's6',
        row: makeRow(1, 2, 3, 4, 7, 8, 6, 5),
        found: ['v2'],
        dim: ['v7', 'v8', 'v6', 'v5'],
      },
      facts: makeFacts('cell 1', 'found', 13, 'Sorting would have looked at about 24.'),
    },
  ],
};
