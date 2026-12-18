import { createGridScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const WALLS = ['1,0', '1,2', '1,3', '2,3', '3,0', '3,1'];
const EXIT = '3,3';
const makeBoard = (...trail) => ({
  ...Object.fromEntries(WALLS.map((k) => [k, ''])),
  [EXIT]: 'exit',
  ...Object.fromEntries(trail.map((k, idx) => [k, k === EXIT ? 'exit' : idx + 1])),
});

const PSEUDOCODE = `
solve(square):
    if square is the exit: return yes
    put square on the trail
    for each neighbour: right, forward, left, back:
        if it is open and not on the trail:
            if solve(neighbour): return yes
    take square off the trail      // dead end
    return no
`;

const makeFacts = (trailLen, stepped, backedOut, note) => ({
  rows: [
    { label: 'Trail', detail: 'squares', value: trailLen, active: true },
    { label: 'Squares stepped on', value: stepped },
    { label: 'Backed out of', value: backedOut },
  ],
  note,
});

export const mazeLesson = {
  id: 'maze',
  title: 'Solving a Maze',
  createScene: (container) =>
    createGridScene(container, {
      rows: 4,
      cols: 4,
      across: ['0', '1', '2', '3'],
      down: ['row 0', 'row 1', 'row 2', 'row 3'],
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The walk')],
  steps: [
    {
      label: 'A way through',
      kind: 'Problem',
      body: [
        'The plain blocks are walls. A walker stands on square 1 at the back-left and has to reach the exit at the front-right, moving one square at a time.',
        'It cannot see the maze from above. All it can do is try a direction and find out.',
      ],
      state: { values: makeBoard('0,0'), lit: ['0,0'], found: [EXIT] },
      facts: makeFacts(1, 1, 0),
    },
    {
      label: 'Pick an order and keep to it',
      kind: 'Step',
      body: [
        'The rule: at every square try <strong>right</strong> first, then forward, then left, then back. Take the first way that is open, and leave a numbered marker on each square.',
        'Right is open three times running. Then there is a wall ahead and nothing new on any side.',
      ],
      state: {
        values: makeBoard('0,0', '0,1', '0,2', '0,3'),
        lit: ['0,0', '0,1', '0,2', '0,3'],
        found: [EXIT],
        say: { at: '0,3', text: 'dead end' },
      },
      facts: makeFacts(4, 4, 0),
      lines: [3, 4, 5, 6],
    },
    {
      label: 'Back up to the last choice',
      kind: 'Backtrack',
      body: [
        'Pick up marker 4 and step back. Square 3 has no other way out either, so pick that up too.',
        'Square 2 is different. Right has been tried, but <strong>forward</strong> has not, and it is open.',
      ],
      state: {
        values: makeBoard('0,0', '0,1'),
        lit: ['0,0', '0,1'],
        found: [EXIT],
        say: { at: '0,1', text: 'forward is untried' },
      },
      facts: makeFacts(2, 4, 2),
      lines: [7, 8],
    },
    {
      label: 'Carry on from there',
      kind: 'Step',
      body: [
        'Forward, and forward again. Now right is open once more, and right is always tried first.',
        'The markers are numbered 3, 4, 5: the old 3 and 4 were picked up, so the trail only ever shows the way that is still alive.',
      ],
      state: {
        values: makeBoard('0,0', '0,1', '1,1', '2,1', '2,2'),
        lit: ['0,0', '0,1', '1,1', '2,1', '2,2'],
        found: [EXIT],
      },
      facts: makeFacts(5, 7, 2),
      lines: [4, 5, 6],
    },
    {
      label: 'Out',
      kind: 'Found',
      body: [
        'A wall to the right, so forward. Then right, onto the exit.',
        'The trail left on the floor is the route: seven squares, start to finish. The dead end is not part of it.',
      ],
      state: {
        values: makeBoard('0,0', '0,1', '1,1', '2,1', '2,2', '3,2', EXIT),
        found: ['0,0', '0,1', '1,1', '2,1', '2,2', '3,2', EXIT],
      },
      facts: makeFacts(7, 9, 2),
      lines: [2],
    },
    {
      label: 'The same search everywhere',
      kind: 'Result',
      body: [
        'The trail is the recursion stack: each marker is one call still waiting for an answer. Picking a marker up is that call returning “no”.',
        'Sudoku is the same search with digits in place of directions: write one in, carry on, and if a square has no digit left to try, rub out the last one and try the next.',
      ],
      note: {
        title: 'Good to know',
        text: 'This finds a way out, not the shortest. For the shortest, use breadth-first search.',
      },
      state: {
        values: makeBoard('0,0', '0,1', '1,1', '2,1', '2,2', '3,2', EXIT),
        found: ['0,0', '0,1', '1,1', '2,1', '2,2', '3,2', EXIT],
      },
      facts: makeFacts(7, 9, 2, 'One square, row 2 column 0, was never visited.'),
    },
  ],
};
