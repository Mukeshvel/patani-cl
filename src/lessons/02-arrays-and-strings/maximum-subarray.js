import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';
import { createRowScene } from './_scene.js';

const NUMS = [3, -4, 5, -2, 4, -6, 1];
const VALUES = Object.fromEntries(NUMS.map((n, i) => [`c${i}`, n < 0 ? `−${-n}` : n]));
const ALL_IDS = NUMS.map((_, i) => `c${i}`);
const sliceIds = (a, b) => ALL_IDS.slice(a, b + 1);

const PSEUDOCODE = `
max_subarray(a):
    run ← 0
    best ← the first item
    for each x in a:
        run ← run + x
        if run > best: best ← run
        if run < 0: run ← 0     // a run in debt is dropped
    return best
`;

const makeFacts = (run, best, note) => ({
  rows: [
    { label: 'Current run', value: run },
    { label: 'Best so far', value: best, active: true },
  ],
  note,
});

export const maximumSubarrayLesson = {
  id: 'maximum-subarray',
  title: 'Maximum Subarray',
  createScene: (container) => createRowScene(container, { values: VALUES, cells: 7, markers: ['here'] }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Totals')],
  steps: [
    {
      label: 'The best stretch',
      kind: 'Problem',
      body: [
        'Some of these numbers are gains and some are losses. Which unbroken stretch adds up to the most?',
        'There are n² stretches to try. But one pass along the row is enough, if you carry the right two numbers with you.',
      ],
      state: { key: 'k1', row: ALL_IDS },
      facts: makeFacts('–', '–'),
    },
    {
      label: 'Keep a running total',
      kind: 'Step',
      body: [
        'Walk along the row adding each number to a <strong>run</strong>. After the first cell the run is 3, and that is also the best seen so far.',
      ],
      state: {
        key: 'k2',
        row: ALL_IDS,
        marks: { here: 0 },
        lit: sliceIds(0, 0),
        bands: [[0, 0]],
        say: { over: 0, text: 'run = 3' },
      },
      facts: makeFacts(3, 3),
      lines: [5, 6],
    },
    {
      label: 'Drop a run in debt',
      kind: 'Step',
      body: [
        'Adding −4 takes the run to −1. A run that has gone negative can only drag down whatever comes next.',
        'So forget it. The next cell starts a new run from nothing. The best so far is still 3.',
      ],
      note: {
        title: 'The whole trick',
        text: 'Anything that sums to less than zero is not worth carrying forward.',
      },
      state: {
        key: 'k3',
        row: ALL_IDS,
        marks: { here: 1 },
        dim: sliceIds(0, 1),
        bands: [[0, 0]],
        say: { over: 1, text: 'run = −1: drop it' },
      },
      facts: makeFacts(-1, 3),
      lines: [7],
    },
    {
      label: 'Start afresh',
      kind: 'Step',
      body: ['5 begins a new run, and 5 beats the old best of 3.'],
      state: {
        key: 'k4',
        row: ALL_IDS,
        marks: { here: 2 },
        dim: sliceIds(0, 1),
        lit: sliceIds(2, 2),
        bands: [[2, 2]],
        say: { over: 2, text: 'run = 5' },
      },
      facts: makeFacts(5, 5),
      lines: [5, 6],
    },
    {
      label: 'A dip can be worth it',
      kind: 'Step',
      body: [
        '−2 lowers the run to 3. That is still positive, so it is kept. Then 4 lifts it to 7: a new best.',
        'A small loss was worth sitting through for what came after it.',
      ],
      state: {
        key: 'k5',
        row: ALL_IDS,
        marks: { here: 4 },
        dim: sliceIds(0, 1),
        lit: sliceIds(2, 4),
        bands: [[2, 4]],
        say: { over: 4, text: 'run = 7' },
      },
      facts: makeFacts(7, 7),
      lines: [5, 6],
    },
    {
      label: 'One pass',
      kind: 'Result',
      body: [
        '−6 and 1 leave the run at 2, which never beats 7. The best stretch is 5, −2, 4.',
        'Every number was looked at once. This is Kadane’s algorithm, and it is dynamic programming in its smallest form: the best run ending here depends only on the best run ending one cell back.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) time and two variables of memory.',
      },
      state: {
        key: 'k6',
        row: ALL_IDS,
        marks: { here: 6 },
        dim: sliceIds(0, 1),
        found: sliceIds(2, 4),
        lit: sliceIds(5, 6),
        bands: [[2, 4]],
        say: { over: 3, text: 'best = 7' },
      },
      facts: makeFacts(2, 7),
      lines: [8],
    },
  ],
};
