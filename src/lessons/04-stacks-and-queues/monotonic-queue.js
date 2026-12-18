import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';
import { createArrayCellsScene } from './_scene.js';

const INPUT_VALUES = [4, 2, 5, 1, 3, 6];
const VALUES_BY_ID = Object.fromEntries(INPUT_VALUES.map((v, i) => [`q${i}`, v]));
const ALL_IDS = INPUT_VALUES.map((_, i) => `q${i}`);
const pickIds = (...indices) => indices.map((i) => `q${i}`);

const CODE = `
window_maximums(a, k):
    for each x in a, at index i:
        while the back of the deque is smaller than x:
            pop it from the back      // it can never win now
        push x at the back
        if the front has left the window: pop it from the front
        once the window is full: the front is its maximum
`;

const makeFacts = (deque, maximums, note) => ({
  rows: [
    {
      label: 'Deque',
      detail: 'front first',
      chips: deque.map((v, i) => ({ text: v, tone: i === 0 ? 'best' : '' })),
      active: true,
    },
    {
      label: 'Maximums',
      chips: maximums.length
        ? maximums.map((v) => ({ text: v }))
        : [{ text: 'none yet', tone: 'quiet' }],
    },
  ],
  note,
});

export const monotonicQueueLesson = {
  id: 'monotonic-queue',
  title: 'Monotonic Queue',
  createScene: (container) =>
    createArrayCellsScene(container, { values: VALUES_BY_ID, cells: 6 }),
  cards: [createStepCard, createCodeCard(CODE), createFactsCard('Candidates')],
  steps: [
    {
      label: 'The biggest in every window',
      kind: 'Problem',
      body: [
        'Slide a window of three along this row and report the largest value in it each time.',
        'Scanning each window afresh costs three looks per window. A deque that keeps only the values that could still win does it in one pass.',
      ],
      state: { key: 'w1', row: ALL_IDS },
      facts: makeFacts([], []),
    },
    {
      label: 'Keep the candidates',
      kind: 'Step',
      body: [
        '4 arrives: a candidate. 2 arrives. It is smaller than 4, but it is also newer, so it will outlast 4 in the window. It might be the maximum later. Keep both.',
      ],
      state: {
        key: 'w2',
        row: ALL_IDS,
        bands: [[0, 1]],
        lit: pickIds(0, 1),
        say: { over: 1, text: 'smaller, but newer' },
      },
      facts: makeFacts([4, 2], []),
      lines: [5],
    },
    {
      label: 'Bigger and newer beats both',
      kind: 'Step',
      body: [
        '5 arrives. It is bigger than 2 and bigger than 4, and it will be in the window longer than either. Neither can ever be the maximum again: throw them out.',
        'The window is full, and the front of the deque is its maximum: 5.',
      ],
      note: {
        title: 'Why “monotonic”',
        text: 'What is left in the deque always runs from biggest to smallest.',
      },
      state: {
        key: 'w3',
        row: ALL_IDS,
        bands: [[0, 2]],
        dim: pickIds(0, 1),
        found: pickIds(2),
        say: { over: 2, text: 'max = 5' },
      },
      facts: makeFacts([5], [5]),
      lines: [3, 4, 5],
    },
    {
      label: 'Slide',
      kind: 'Step',
      body: [
        'The window moves on and 1 arrives. It beats nothing, so it queues up behind 5. The maximum is still the front: 5.',
      ],
      state: {
        key: 'w4',
        row: ALL_IDS,
        bands: [[1, 3]],
        dim: pickIds(0, 1),
        found: pickIds(2),
        lit: pickIds(3),
        say: { over: 2, text: 'max = 5' },
      },
      facts: makeFacts([5, 1], [5, 5]),
      lines: [7],
    },
    {
      label: 'Out of the back',
      kind: 'Step',
      body: [
        '3 arrives and knocks out 1, which is smaller and older. 5 is still inside the window, and still the maximum.',
      ],
      state: {
        key: 'w5',
        row: ALL_IDS,
        bands: [[2, 4]],
        dim: pickIds(0, 1, 3),
        found: pickIds(2),
        lit: pickIds(4),
        say: { over: 2, text: 'max = 5' },
      },
      facts: makeFacts([5, 3], [5, 5, 5]),
      lines: [3, 4],
    },
    {
      label: 'One pass',
      kind: 'Result',
      body: [
        '6 arrives and clears the deque. 5 would have left anyway: the window has moved past it, and values that fall out of the window are dropped from the front.',
        'Every value entered the deque once and left it once.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) in total, whatever the window size.',
      },
      state: {
        key: 'w6',
        row: ALL_IDS,
        bands: [[3, 5]],
        dim: pickIds(0, 1, 2, 3, 4),
        found: pickIds(5),
        say: { over: 5, text: 'max = 6' },
      },
      facts: makeFacts([6], [5, 5, 5, 6]),
      lines: [6, 7],
    },
  ],
};
