import { createGridScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const FIB = [0, 1, 1, 2, 3, 5, 8, 13];
const fibValues = (count) => Object.fromEntries(FIB.slice(0, count).map((v, i) => [`0,${i}`, v]));

const PSEUDOCODE = `
fib(n):
    table[0] ← 0
    table[1] ← 1
    for i from 2 to n:
        table[i] ← table[i − 1] + table[i − 2]
    return table[n]
`;

const makeFacts = (filled, note) => ({
  rows: [
    { label: 'Cells filled', detail: 'of 8', value: filled, meter: filled / 8, active: true },
    { label: 'Calls made', value: 1 },
    { label: 'Additions', value: Math.max(0, filled - 2) },
  ],
  note,
});

export const tabulationLesson = {
  id: 'tabulation',
  title: 'Tabulation',
  createScene: (container) =>
    createGridScene(container, {
      rows: 1,
      cols: 8,
      across: ['0', '1', '2', '3', '4', '5', '6', '7'],
      down: ['fib'],
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The table')],
  steps: [
    {
      label: 'Start from the bottom',
      kind: 'Concept',
      body: [
        'Memoization starts with the big question and works down, saving answers as it goes. <strong>Tabulation</strong> turns that round: answer the smallest questions first, and build up.',
        'There is no recursion. There is just a table, with one cell for each subproblem, filled in an order that makes sure everything a cell needs is already there.',
      ],
      state: {},
      facts: makeFacts(0, 'One cell for each of fib(0) to fib(7).'),
    },
    {
      label: 'The base cases',
      kind: 'Setup',
      body: [
        'Two answers need no working out: fib(0) is 0 and fib(1) is 1. Write them in.',
        'These are the same base cases the recursion had. Here they are simply where the table starts.',
      ],
      state: { values: fibValues(2) },
      facts: makeFacts(2),
      lines: [2, 3],
    },
    {
      label: 'Each from the two before',
      kind: 'Fill',
      body: [
        'fib(2) is fib(1) + fib(0). Both are already in the table, so it is one addition: 1.',
        'Nothing was called and nothing was looked for. The two cells to its left were simply read.',
      ],
      state: {
        values: fibValues(3),
        lit: ['0,0', '0,1'],
        say: { at: '0,2', text: '0 + 1 = 1' },
      },
      facts: makeFacts(3),
      lines: [4, 5],
    },
    {
      label: 'Left to right',
      kind: 'Fill',
      body: [
        'Carry on along the row. Each new cell reads its two neighbours on the left and adds them: 2, then 3, then 5.',
        'The order matters. Going left to right means a cell is never read before it has been written.',
      ],
      state: {
        values: fibValues(6),
        lit: ['0,3', '0,4'],
        say: { at: '0,5', text: '2 + 3 = 5' },
      },
      facts: makeFacts(6),
      lines: [4, 5],
    },
    {
      label: 'The answer is the last cell',
      kind: 'Result',
      body: [
        'Two more and the table is full: fib(7) is 13.',
        'Eight cells, six additions. The recursive version, with nothing saved, makes 41 calls to get the same number.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) time: one pass along the table, constant work per cell.',
      },
      state: {
        values: fibValues(8),
        lit: ['0,5', '0,6'],
        found: ['0,7'],
        say: { at: '0,7', text: '5 + 8 = 13' },
      },
      facts: makeFacts(8),
      lines: [6],
    },
    {
      label: 'Keep only what you need',
      kind: 'Refine',
      body: [
        'Look at what each cell actually read: only the two before it. Everything further left is never used again.',
        'So the whole table can be replaced by two variables. Seeing which cells are still needed is something a table makes easy, and recursion hides.',
      ],
      note: {
        title: 'Memo or table?',
        text: 'Same idea, same speed. The table avoids deep recursion; the memo only solves the subproblems it meets.',
      },
      state: {
        values: fibValues(8),
        dim: ['0,0', '0,1', '0,2', '0,3', '0,4', '0,5'],
        lit: ['0,6'],
        found: ['0,7'],
      },
      facts: makeFacts(8, 'Memory: O(1) instead of O(n).'),
    },
  ],
};
