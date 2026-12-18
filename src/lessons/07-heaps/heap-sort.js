import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const PATHS = ['', 'L', 'R', 'LL', 'LR', 'RL'];
const LABELS = Object.fromEntries([3, 4, 5, 7, 8, 9].map((v) => [`n${v}`, String(v)]));
const treeOf = (...vals) => Object.fromEntries(vals.map((v, i) => [`n${v}`, PATHS[i]]));

const PSEUDOCODE = `
heap_sort(a):
    arrange a as a max-heap
    for end from the last cell down to the second:
        swap a[0] with a[end]      // the biggest goes to the end
        sift a[0] down, ignoring cells from end onwards
`;

const makeFacts = (arr, sorted, note) => ({
  rows: [
    {
      label: 'The array',
      chips: arr.map((v, i) => ({ text: v, tone: i >= arr.length - sorted ? 'best' : '' })),
      active: true,
    },
    { label: 'Still a heap', value: arr.length - sorted },
    { label: 'Sorted', value: sorted },
  ],
  note,
});

export const heapSortLesson = {
  id: 'heap-sort',
  title: 'Heap Sort',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: [192.5, 96.25] }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('In the array')],
  steps: [
    {
      label: 'A heap knows its biggest',
      kind: 'Idea',
      body: [
        'This is a <strong>max-heap</strong>: every parent is bigger than its children, so the biggest value is at the root.',
        'Sorting with it is simple to state. Take the biggest, then the biggest of what is left, and so on. The clever part is where the taken values are kept.',
      ],
      state: {
        tree: treeOf(9, 7, 8, 3, 5, 4),
        found: ['n9'],
        say: { at: 'n9', text: 'the biggest' },
      },
      facts: makeFacts([9, 7, 8, 3, 5, 4], 0),
      lines: [2],
    },
    {
      label: 'Swap it to the end',
      kind: 'Step',
      body: [
        'Swap the root with the last item of the heap. 9 is now in the last cell of the array, which is exactly where the biggest value belongs.',
        'Fence that cell off. The heap is one smaller, and its root is wrong.',
      ],
      state: {
        tree: treeOf(4, 7, 8, 3, 5, 9),
        dim: ['n9'],
        lit: ['n4'],
        say: { at: 'n9', text: 'in its final place' },
      },
      facts: makeFacts([4, 7, 8, 3, 5, 9], 1),
      lines: [4],
    },
    {
      label: 'Repair the heap',
      kind: 'Step',
      body: [
        'Sift the new root down, as when taking from any heap: 4 swaps with its bigger child, 8. The fenced cell is not looked at.',
        'The biggest of what remains is on top again.',
      ],
      state: { tree: treeOf(8, 7, 4, 3, 5, 9), dim: ['n9'], found: ['n8'] },
      facts: makeFacts([8, 7, 4, 3, 5, 9], 1),
      lines: [5],
    },
    {
      label: 'Again',
      kind: 'Step',
      body: [
        'Swap 8 to the end of the heap, beside 9, and fence it off. Sift 5 down past 7.',
        'The sorted part grows from the back of the array as the heap shrinks from the front.',
      ],
      state: { tree: treeOf(7, 5, 4, 3, 8, 9), dim: ['n8', 'n9'], found: ['n7'] },
      facts: makeFacts([7, 5, 4, 3, 8, 9], 2),
      lines: [3, 4, 5],
    },
    {
      label: 'And again',
      kind: 'Step',
      body: [
        '7 goes to the end of the heap and is fenced off. 3, now on top, sifts down past 5.',
        'Half the array is sorted, and the heap is down to three.',
      ],
      state: { tree: treeOf(5, 3, 4, 7, 8, 9), dim: ['n7', 'n8', 'n9'], found: ['n5'] },
      facts: makeFacts([5, 3, 4, 7, 8, 9], 3),
      lines: [3, 4, 5],
    },
    {
      label: 'Until the heap is gone',
      kind: 'Result',
      body: [
        'Two more rounds and nothing is left in the heap. Read the tree level by level, which is the order of the array: 3, 4, 5, 7, 8, 9.',
        'No second array was needed. The heap and the sorted part shared the one array throughout.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n log n) always, with O(1) extra memory. It does not keep equal items in their original order.',
      },
      state: { tree: treeOf(3, 4, 5, 7, 8, 9), found: ['n3', 'n4', 'n5', 'n7', 'n8', 'n9'] },
      facts: makeFacts([3, 4, 5, 7, 8, 9], 6),
    },
  ],
};
