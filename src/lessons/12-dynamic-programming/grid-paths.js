import { createGridScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const GRID = [
  [1, 1, 1, 1],
  [1, 2, 3, 4],
  [1, 3, 6, 10],
];
const gridValues = (pred) =>
  Object.fromEntries(
    GRID.flatMap((row, r) => row.map((v, c) => [`${r},${c}`, v]).filter((_, c) => pred(r, c))),
  );

const PSEUDOCODE = `
count_paths(rows, cols):
    ways[0][any c] ← 1,  ways[any r][0] ← 1
    for r from 1 to rows − 1:
        for c from 1 to cols − 1:
            ways[r][c] ← ways[r − 1][c] + ways[r][c − 1]
    return ways[last r][last c]
`;

const makeFacts = (filled, routes, note) => ({
  rows: [
    { label: 'Grid', value: '3 × 4' },
    { label: 'Squares filled', detail: 'of 12', value: filled, meter: filled / 12 },
    { label: 'Routes to the far corner', value: routes, active: true },
  ],
  note,
});

export const gridPathsLesson = {
  id: 'grid-paths',
  title: 'Grid Paths',
  createScene: (container) =>
    createGridScene(container, {
      rows: 3,
      cols: 4,
      across: ['0', '1', '2', '3'],
      down: ['row 0', 'row 1', 'row 2'],
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Progress')],
  steps: [
    {
      label: 'Only right, only down',
      kind: 'Problem',
      body: [
        'A robot stands on the back-left square of a 3 × 4 grid. It can step one square right or one square forward, never back. How many different routes take it to the opposite corner?',
        'Start with what is certain: there is exactly one way to be where it already is.',
      ],
      state: {
        values: gridValues((r, c) => r === 0 && c === 0),
        say: { at: '0,0', text: 'start' },
      },
      facts: makeFacts(1, '–'),
    },
    {
      label: 'The edges are easy',
      kind: 'Base case',
      body: [
        'Along the back row the robot can only have kept going right. Along the left column it can only have kept coming forward.',
        'One route to each of those squares.',
      ],
      state: { values: gridValues((r, c) => r === 0 || c === 0) },
      facts: makeFacts(6, '–'),
      lines: [2],
    },
    {
      label: 'Arrive from behind or from the left',
      kind: 'Rule',
      body: [
        'Any other square can be entered in only two ways: from the square behind it, or from the square to its left.',
        'So the routes to it are the routes to those two, added together. For this square, 1 + 1 = 2.',
      ],
      state: {
        values: gridValues((r, c) => r === 0 || c === 0 || (r === 1 && c === 1)),
        lit: ['0,1', '1,0'],
        found: ['1,1'],
        say: { at: '1,1', text: '1 + 1 = 2' },
      },
      facts: makeFacts(7, '–'),
      lines: [5],
    },
    {
      label: 'Fill the row',
      kind: 'Step',
      body: [
        'Carry on along the row. Each square adds the one behind it and the one to its left, both already filled in.',
        '2 + 1 = 3, then 3 + 1 = 4.',
      ],
      state: {
        values: gridValues((r, c) => r < 2 || c === 0),
        lit: ['0,3', '1,2'],
        found: ['1,3'],
        say: { at: '1,3', text: '1 + 3 = 4' },
      },
      facts: makeFacts(9, '–'),
      lines: [3, 4, 5],
    },
    {
      label: 'The far corner',
      kind: 'Step',
      body: [
        'The front row goes the same way: 3, then 6, then the corner: 4 from behind plus 6 from the left.',
        'Ten routes.',
      ],
      state: {
        values: gridValues(() => true),
        lit: ['1,3', '2,2'],
        found: ['2,3'],
        say: { at: '2,3', text: '4 + 6 = 10' },
      },
      facts: makeFacts(12, 10),
      lines: [5, 6],
    },
    {
      label: 'One table, many questions',
      kind: 'Result',
      body: [
        'Each square was filled once, from two neighbours. The same table handles the usual twists.',
        'A blocked square simply gets 0. If squares have costs and you want the cheapest route, take the <em>smaller</em> of the two neighbours instead of adding them.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(rows × columns) time. Only the previous row is ever read, so one row of memory is enough.',
      },
      state: { values: gridValues(() => true), found: ['2,3'] },
      facts: makeFacts(12, 10),
    },
  ],
};
