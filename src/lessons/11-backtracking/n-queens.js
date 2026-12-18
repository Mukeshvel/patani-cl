import { createGridScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const BOARD_N = 4;
const cellKey = (r, c) => `${r},${c}`;

function boardState(...queens) {
  const values = {};
  const dim = [];
  const found = [];
  queens.forEach((col, row) => {
    values[cellKey(row, col)] = 'Q';
    found.push(cellKey(row, col));
  });
  for (let r = queens.length; r < BOARD_N; r++) {
    for (let c = 0; c < BOARD_N; c++) {
      if (queens.some((qc, qr) => qc === c || Math.abs(qc - c) === r - qr)) {
        values[cellKey(r, c)] = '×';
        dim.push(cellKey(r, c));
      }
    }
  }
  return { values, dim, found };
}

const PSEUDOCODE = `
place(row):
    if row is past the last: a solution
    for each column in this row:
        if no queen attacks that square:
            put a queen there
            place(row + 1)
            take it off again        // backtrack
`;

const makeFacts = (placed, backups, note) => ({
  rows: [
    { label: 'Queens placed', detail: 'of 4', value: placed, meter: placed / 4, active: true },
    { label: 'Times backed up', value: backups },
  ],
  note,
});

export const nQueensLesson = {
  id: 'n-queens',
  title: 'N-Queens',
  createScene: (container) =>
    createGridScene(container, {
      rows: BOARD_N,
      cols: BOARD_N,
      across: ['a', 'b', 'c', 'd'],
      down: ['row 1', 'row 2', 'row 3', 'row 4'],
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The search')],
  steps: [
    {
      label: 'Four queens, no attacks',
      kind: 'Problem',
      body: [
        'Put four queens on a 4 × 4 board so that no two share a row, a column or a diagonal.',
        'There are 1,820 ways to put four queens on sixteen squares. Backtracking finds a good one by trying almost none of them: one queen per row, and give up on a board the moment it cannot be finished.',
      ],
      state: boardState(),
      facts: makeFacts(0, 0),
    },
    {
      label: 'Place one, cross out what it attacks',
      kind: 'Place',
      body: [
        'Put the first queen in the first square of row 1. Cross out every square below that it attacks: its column and its diagonal.',
        'Those squares are ruled out for good, as long as this queen stays.',
      ],
      state: boardState(0),
      facts: makeFacts(1, 0),
      lines: [3, 4, 5],
    },
    {
      label: 'The next row',
      kind: 'Place',
      body: [
        'Row 2 has two safe squares left. Take the first, c, and cross out what the new queen attacks.',
      ],
      state: boardState(0, 2),
      facts: makeFacts(2, 0),
      lines: [6],
    },
    {
      label: 'A dead end',
      kind: 'Dead end',
      body: [
        'Row 3 has no safe square at all. This board can never be finished, whatever is done in row 4.',
        'So nothing more is tried on it. Everything that would have followed is skipped at a stroke: that is the power of backtracking.',
      ],
      state: { ...boardState(0, 2), say: { at: '2,1', text: 'nowhere is safe' } },
      facts: makeFacts(2, 0),
      lines: [4],
    },
    {
      label: 'Step back and try the next',
      kind: 'Backtrack',
      body: [
        'Take the last queen off and try the next square in its row, d. Now row 3 has a safe square, b. But then row 4 has none.',
        'Both squares in row 2 have failed. The fault lies further back: with the very first queen.',
      ],
      state: { ...boardState(0, 3, 1), say: { at: '3,2', text: 'nowhere is safe' } },
      facts: makeFacts(3, 1),
      lines: [7],
    },
    {
      label: 'A solution',
      kind: 'Result',
      body: [
        'Move the first queen to b and go again: d in row 2, a in row 3, c in row 4. Four queens, none attacking another.',
        'It took a handful of placements, because every dead end was dropped as soon as it showed itself.',
      ],
      note: {
        title: 'The pattern',
        text: 'Choose, check, go deeper; when stuck, undo the last choice and try the next. Sudoku, mazes and timetables are solved the same way.',
      },
      state: boardState(1, 3, 0, 2),
      facts: makeFacts(4, 3, 'b, d, a, c.'),
      lines: [2],
    },
  ],
};
