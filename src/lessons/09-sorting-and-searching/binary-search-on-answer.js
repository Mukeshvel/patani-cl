import { createArrayScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const MIN_SIZE = 5;
const FEASIBLE = [false, false, true, true, true, true, true, true];
const VALUES = Object.fromEntries(FEASIBLE.map((ok, i) => [`t${i + MIN_SIZE}`, ok ? 'yes' : 'no']));
const makeRow = (...tested) =>
  FEASIBLE.map((_, i) => (tested.includes(i + MIN_SIZE) ? `t${i + MIN_SIZE}` : null));
const ALL_ROW = FEASIBLE.map((_, i) => `t${i + MIN_SIZE}`);

const PSEUDOCODE = `
smallest_that_works(lo, hi):
    while lo < hi:
        mid ← halfway between lo and hi
        if works(mid):
            hi ← mid          // mid may be the answer
        else:
            lo ← mid + 1      // mid is too small
    return lo

works(size):
    load the parcels in order, starting a new
        trip when the next one will not fit
    return trips used ≤ trips allowed
`;

const makeFacts = (still, tested, note) => ({
  rows: [
    { label: 'Parcels', detail: 'in this order', chips: [{ text: 5 }, { text: 3 }, { text: 4 }] },
    { label: 'Trips allowed', value: 2 },
    { label: 'Could still be', value: still, active: true },
    {
      label: 'Sizes tested',
      chips: tested.length
        ? tested.map(([size, ok]) => ({ text: size, tone: ok ? 'best' : 'quiet' }))
        : [{ text: 'none', tone: 'quiet' }],
    },
  ],
  note,
});

export const binarySearchOnAnswerLesson = {
  id: 'binary-search-on-answer',
  title: 'Binary Search on the Answer',
  createScene: (container) =>
    createArrayScene(container, {
      values: VALUES,
      cells: 8,
      face: (i) => i + MIN_SIZE,
      markers: ['lo', 'hi'],
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The search')],
  steps: [
    {
      label: 'No array to search',
      kind: 'Problem',
      body: [
        'Three parcels weighing 5, 3 and 4 must go out in order, in at most two trips. What is the <strong>smallest lorry</strong> that can do it?',
        'It must hold the biggest parcel, so at least 5. A lorry of 12 takes everything at once. The answer is somewhere in the row 5 to 12, and nothing in the problem is sorted.',
      ],
      state: { key: 'a1', row: makeRow(), marks: { lo: 0, hi: 7 } },
      facts: makeFacts('5 to 12', []),
    },
    {
      label: 'Guess the middle and check',
      kind: 'Step',
      body: [
        'Finding the best size directly is awkward. <em>Checking</em> one size is easy: load parcels until the next will not fit, then start a new trip.',
        'Try 8. First trip 5 + 3, second trip 4. Two trips: it works. So anything bigger works too, and hi comes down to 8.',
      ],
      state: {
        key: 'a2',
        row: makeRow(8),
        marks: { lo: 0, hi: 3 },
        lit: ['t8'],
        bands: [[0, 3]],
        say: { over: 3, text: '5+3, then 4' },
      },
      facts: makeFacts('5 to 8', [[8, true]]),
      lines: [3, 4, 5],
    },
    {
      label: 'Too small',
      kind: 'Step',
      body: [
        'Middle of 5 to 8: try 6. Trip one takes 5, trip two takes 3, and 4 is left over. Three trips: it fails.',
        'So anything smaller fails too. lo moves past it, to 7.',
      ],
      state: {
        key: 'a3',
        row: makeRow(8, 6),
        marks: { lo: 2, hi: 3 },
        lit: ['t6'],
        dim: ['t8'],
        bands: [[2, 3]],
        say: { over: 1, text: '5, 3, 4: three trips' },
      },
      facts: makeFacts('7 to 8', [
        [8, true],
        [6, false],
      ]),
      lines: [6, 7],
    },
    {
      label: 'Closing in',
      kind: 'Step',
      body: [
        'Try 7. Trip one takes 5, trip two takes 3 + 4. It works, so hi comes down to 7.',
        'lo and hi now meet. The smallest lorry is 7, found with three checks.',
      ],
      state: {
        key: 'a4',
        row: makeRow(8, 6, 7),
        marks: { lo: 2, hi: 2 },
        found: ['t7'],
        dim: ['t8', 't6'],
        bands: [[2, 2]],
        say: { over: 2, text: '5, then 3+4' },
      },
      facts: makeFacts('7', [
        [8, true],
        [6, false],
        [7, true],
      ]),
      lines: [4, 5, 8],
    },
    {
      label: 'The sorted row was hidden',
      kind: 'Why it works',
      body: [
        'Write down the answer to “does this size work?” for every size, and the row reads no, no, yes, yes, yes… All the noes come first, then all the yeses.',
        'That is a sorted row. Binary search needs nothing more: it is looking for the place where no turns into yes.',
      ],
      state: {
        key: 'a5',
        row: ALL_ROW,
        found: ['t7'],
        dim: ['t5', 't6'],
        marks: { lo: 2, hi: 2 },
      },
      facts: makeFacts(
        '7',
        [
          [8, true],
          [6, false],
          [7, true],
        ],
        'Never worked out: 5, 9, 10, 11, 12.',
      ),
    },
    {
      label: 'Smallest that works',
      kind: 'Pattern',
      body: [
        'Look for this shape: “the smallest X such that…” or “the largest X such that…”, where a check is easy and making X bigger can only help.',
        'The slowest speed that still arrives on time. The largest gap you can keep between items. The smallest page size that fits a book into k volumes.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) per check, and log(range) checks: O(n log range) in all.',
      },
      state: { key: 'a6', row: ALL_ROW, found: ['t7'], dim: ['t5', 't6'] },
      facts: makeFacts('7', [
        [8, true],
        [6, false],
        [7, true],
      ]),
    },
  ],
};
