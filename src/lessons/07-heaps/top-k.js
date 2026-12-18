import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const SPREAD = [192.5, 96.25];
const STREAM = [5, 9, 2, 7, 1, 8];
const LABELS = Object.fromEntries(STREAM.map((v) => [`n${v}`, String(v)]));

const PSEUDOCODE = `
top_k(stream, k):
    heap ← an empty min-heap
    for each x in the stream:
        if the heap holds fewer than k: insert x
        else if x > the heap's smallest:
            take the smallest out, insert x
        // otherwise x is not in the top k: drop it
    return what the heap holds
`;

const makeFacts = (seen, top, note) => ({
  rows: [
    {
      label: 'Stream',
      chips: STREAM.map((v, i) => ({ text: v, tone: i < seen ? 'quiet' : i === seen ? 'best' : '' })),
    },
    {
      label: 'Top 3 so far',
      chips: top.length ? top.map((v) => ({ text: v })) : [{ text: 'none yet', tone: 'quiet' }],
    },
    {
      label: 'Smallest of them',
      value: top.length ? Math.min(...top) : '–',
      active: top.length > 0,
    },
  ],
  note,
});

export const topKLesson = {
  id: 'top-k',
  title: 'Top-K Problems',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: SPREAD, waiting: true }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('So far')],
  steps: [
    {
      label: 'The three biggest',
      kind: 'Problem',
      body: [
        'Numbers arrive one at a time: 5, 9, 2, 7, 1, 8… Keep track of the <strong>three biggest</strong> seen so far.',
        'Sorting everything works, but it does far too much, and a stream may never end. The trick is to remember only three numbers, in a heap.',
      ],
      state: {
        tree: { n5: '^' },
        say: { at: 'n5', text: 'first to arrive' },
      },
      facts: makeFacts(0, []),
    },
    {
      label: 'Fill the heap',
      kind: 'Setup',
      body: [
        'The first three go straight in. It is a <strong>min</strong>-heap, so the smallest of the three, 2, sits on top.',
        'That seems backwards for finding the biggest. But the one on top is the one most at risk: the weakest of the current top three.',
      ],
      note: {
        title: 'The idea',
        text: 'To stay in the top three, a newcomer only has to beat the weakest member.',
      },
      state: {
        tree: { n2: '', n9: 'L', n5: 'R' },
        found: ['n2'],
        say: { at: 'n2', text: 'weakest of the three' },
      },
      facts: makeFacts(3, [5, 9, 2]),
      lines: [2, 4],
    },
    {
      label: 'A newcomer',
      kind: 'Compare',
      body: [
        '7 arrives. Compare it with the root, and only the root: 7 is bigger than 2.',
        'So 7 belongs in the top three, and 2 no longer does.',
      ],
      state: {
        tree: { n2: '', n9: 'L', n5: 'R', n7: '^' },
        found: ['n2'],
        lit: ['n7'],
        say: { at: 'n7', text: '7 > 2: it is in' },
      },
      facts: makeFacts(3, [5, 9, 2]),
      lines: [5],
    },
    {
      label: 'Swap it in',
      kind: 'Replace',
      body: [
        '2 is taken out and 7 inserted. The heap sorts itself out, and the new weakest member, 5, rises to the top.',
        'The heap never grows past three items, however long the stream is.',
      ],
      state: {
        tree: { n5: '', n9: 'L', n7: 'R' },
        found: ['n5'],
        say: { at: 'n5', text: 'weakest of the three' },
      },
      facts: makeFacts(4, [5, 9, 7]),
      lines: [6],
    },
    {
      label: 'Not good enough',
      kind: 'Compare',
      body: [
        '1 arrives. It is smaller than the root, 5, so it is smaller than all three of them.',
        'One comparison and it is gone. Most of a stream is dismissed this cheaply.',
      ],
      state: {
        tree: { n5: '', n9: 'L', n7: 'R', n1: '^' },
        found: ['n5'],
        dim: ['n1'],
        say: { at: 'n1', text: '1 < 5: dropped' },
      },
      facts: makeFacts(4, [5, 9, 7]),
      lines: [7],
    },
    {
      label: 'The answer so far',
      kind: 'Result',
      body: [
        '8 beats 5, so 5 goes and 8 comes in. The heap now holds 9, 8 and 7: the three biggest of everything seen.',
        'Stop the stream at any moment and the answer is ready.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n log k) time and only O(k) memory, where sorting needs O(n log n) and all n items.',
      },
      state: {
        tree: { n7: '', n9: 'L', n8: 'R' },
        lit: ['n7', 'n9', 'n8'],
        say: { at: 'n7', text: 'third biggest' },
      },
      facts: makeFacts(6, [9, 8, 7], 'Six numbers seen, three remembered.'),
      lines: [8],
    },
  ],
};
