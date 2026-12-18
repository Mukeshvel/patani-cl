import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const SPREAD = [192.5, 96.25];
const LABELS = { n1: '1', n3: '3', n4: '4', n5: '5', n6: '6' };

const PSEUDOCODE = `
push(item, priority):
    insert it into the heap

pop():
    take the smallest from the heap
    return it

peek():
    return the root, leaving it there
`;

const COMPARE_TABLE = [
  ['Unsorted list', 'O(1)', 'O(n)'],
  ['Sorted list', 'O(n)', 'O(1)'],
  ['Heap', 'O(log n)', 'O(log n)'],
];

const makeFacts = (waiting, served, note = null) => ({
  rows: [
    {
      label: 'Waiting',
      chips: waiting.length ? waiting.map((v) => ({ text: v })) : [{ text: 'nobody', tone: 'quiet' }],
    },
    {
      label: 'Served',
      chips: served.length
        ? served.map((v) => ({ text: v, tone: 'best' }))
        : [{ text: 'nobody yet', tone: 'quiet' }],
    },
    ...(note === null
      ? []
      : COMPARE_TABLE.map(([label, pushCost, popCost], idx) => ({
          label,
          active: idx === 2,
          chips: [
            { text: `push ${pushCost}`, tone: idx === 2 ? 'best' : 'quiet' },
            { text: `pop ${popCost}`, tone: idx === 2 ? 'best' : 'quiet' },
          ],
        }))),
  ],
  note: note ?? 'Waiting is listed in the order they arrived.',
});

export const priorityQueuesLesson = {
  id: 'priority-queues',
  title: 'Priority Queues',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: SPREAD }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Who goes next')],
  steps: [
    {
      label: 'Most urgent first',
      kind: 'Concept',
      body: [
        'An ordinary queue serves whoever has waited longest. A hospital does not work like that: the most urgent case is seen first, whenever it arrived.',
        'A <strong>priority queue</strong> does the same. Every item has a priority, and the one that comes out is always the most urgent: here, the smallest number.',
      ],
      note: {
        title: 'How it is built',
        text: 'A priority queue says what it does. A heap is the usual way of doing it.',
      },
      state: {
        tree: { n3: '', n5: 'L', n4: 'R' },
        found: ['n3'],
        say: { at: 'n3', text: 'next to be served' },
      },
      facts: makeFacts([5, 3, 4], []),
    },
    {
      label: 'Push: a routine case',
      kind: 'Push',
      body: [
        'A patient with priority 6 arrives. Less urgent than everyone already waiting, so after one comparison with its parent it stays at the bottom.',
        'Nothing else moved.',
      ],
      state: {
        tree: { n3: '', n5: 'L', n4: 'R', n6: 'LL' },
        found: ['n3'],
        lit: ['n6'],
      },
      facts: makeFacts([5, 3, 4, 6], []),
      lines: [1, 2],
    },
    {
      label: 'Push: an emergency',
      kind: 'Push',
      body: [
        'Now a priority 1 arrives, last of all. It starts at the bottom like anyone else, but it is more urgent than its parent, 5, so they swap.',
      ],
      state: {
        tree: { n3: '', n1: 'L', n4: 'R', n6: 'LL', n5: 'LR' },
        found: ['n3'],
        lit: ['n1'],
        say: { at: 'n1', text: '1 < 5: move up' },
      },
      facts: makeFacts([5, 3, 4, 6, 1], []),
      lines: [1, 2],
    },
    {
      label: 'Straight to the front',
      kind: 'Push',
      body: [
        'And it is more urgent than 3, so they swap too. Two swaps, and the last to arrive is the next to be served.',
        'It did not push past everyone. It only compared itself with the two nodes on its own path to the root.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(log n): one comparison per level, however many are waiting.',
      },
      state: {
        tree: { n1: '', n3: 'L', n4: 'R', n6: 'LL', n5: 'LR' },
        found: ['n1'],
        say: { at: 'n1', text: 'next to be served' },
      },
      facts: makeFacts([5, 3, 4, 6, 1], []),
      lines: [1, 2],
    },
    {
      label: 'Pop',
      kind: 'Pop',
      body: [
        '<strong>pop()</strong> takes the root: priority 1 is served. The last item, 5, fills the gap and sifts down past 3.',
        'The heap has put the next most urgent case on top by itself. That is 3, which arrived before nearly everyone.',
      ],
      state: {
        tree: { n3: '', n5: 'L', n4: 'R', n6: 'LL' },
        found: ['n3'],
        say: { at: 'n3', text: 'next to be served' },
      },
      facts: makeFacts([5, 3, 4, 6], [1]),
      lines: [4, 5, 6],
    },
    {
      label: 'Why a heap',
      kind: 'Trade-off',
      body: [
        'You could keep the waiting list unsorted: adding is instant, but finding the most urgent means checking everyone. Or keep it sorted: the most urgent is at the front, but every arrival has to be slotted in.',
        'A heap is quick at both, because it keeps only as much order as the job needs.',
      ],
      note: {
        title: 'Where you meet them',
        text: 'Operating-system schedulers, event simulations, and the shortest-path search later in this course.',
      },
      state: { tree: { n3: '', n5: 'L', n4: 'R', n6: 'LL' }, found: ['n3'] },
      facts: makeFacts([5, 3, 4, 6], [1], 'Both jobs matter, so the heap wins.'),
    },
  ],
};
