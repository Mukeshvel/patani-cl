import { createGridScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const TABLE = [
  [0, 1, 2, 3],
  [1, 1, 2, 3],
  [2, 1, 2, 3],
  [3, 2, 1, 2],
];
const tablePrefix = (maxRow) =>
  Object.fromEntries(
    TABLE.flatMap((row, r) =>
      row.map((v, c) => [`${r},${c}`, v]).filter((_, c) => r === 0 || c === 0 || r <= maxRow),
    ),
  );
const TRACE_PATH = ['3,3', '3,2', '2,1', '1,0', '0,0'];
const TRACE_DIM = Object.keys(tablePrefix(3)).filter((k) => !TRACE_PATH.includes(k));

const PSEUDOCODE = `
edit_distance(a, b):
    edits[i][0] ← i,  edits[0][j] ← j
    for each i, and each j:
        if a[i] = b[j]:
            edits[i][j] ← edits[i − 1][j − 1]
        else:
            edits[i][j] ← 1 + the smallest of
                edits[i − 1][j]         // delete
                edits[i][j − 1]         // insert
                edits[i − 1][j − 1]     // replace
    return edits[last i][last j]
`;

const makeFacts = (rowsFilled, edits, note) => ({
  rows: [
    { label: 'From', value: 'SEA' },
    { label: 'To', value: 'EAT' },
    { label: 'Rows filled', detail: 'of 4', value: rowsFilled, meter: rowsFilled / 4 },
    { label: 'Edits needed', value: edits, active: true },
  ],
  note,
});

export const editDistanceLesson = {
  id: 'edit-distance',
  title: 'Edit Distance',
  createScene: (container) =>
    createGridScene(container, {
      rows: 4,
      cols: 4,
      across: ['–', 'E', 'A', 'T'],
      down: ['–', 'S', 'SE', 'SEA'],
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Two words')],
  steps: [
    {
      label: 'How far apart are two words?',
      kind: 'Problem',
      body: [
        'Turn SEA into EAT using three kinds of change: delete a letter, insert a letter, or replace one with another. The fewest changes needed is the <strong>edit distance</strong>.',
        'The table has a cell for every pair of beginnings. The edges are easy: turning nothing into EAT takes three inserts, and turning SEA into nothing takes three deletes.',
      ],
      note: {
        title: 'Where you meet it',
        text: 'Spell checkers, “did you mean…”, comparing files, matching DNA.',
      },
      state: { values: tablePrefix(0) },
      facts: makeFacts(1, '–'),
      lines: [2],
    },
    {
      label: 'When the letters differ',
      kind: 'Rule one',
      body: [
        'S into E. The letters differ, so one change is needed, on top of the cheapest of three smaller problems: the cell above (delete), the cell to the left (insert), or the cell diagonally back (replace).',
        'The cheapest of those is 0, so the answer is 1: replace S with E.',
      ],
      state: {
        values: tablePrefix(1),
        lit: ['0,0', '0,1', '1,0'],
        found: ['1,1'],
        say: { at: '1,1', text: '1 + min(0, 1, 1) = 1' },
      },
      facts: makeFacts(2, '–'),
      lines: [6, 7, 8, 9, 10],
    },
    {
      label: 'When they match',
      kind: 'Rule two',
      body: [
        'SE into E. The last letters are the same, so that letter costs nothing. The answer is whatever it took before it: the cell diagonally back, 1.',
        'That 1 was “delete the S”, and it still is.',
      ],
      state: {
        values: tablePrefix(2),
        lit: ['1,0'],
        found: ['2,1'],
        say: { at: '2,1', text: 'E = E: still 1' },
      },
      facts: makeFacts(3, '–'),
      lines: [4, 5],
    },
    {
      label: 'The whole table',
      kind: 'Fill',
      body: [
        'The last cell covers both whole words. A and T differ, so it is 1 plus the smallest of its three neighbours, which is the 1 to its left.',
        'SEA becomes EAT in two changes.',
      ],
      state: {
        values: tablePrefix(3),
        lit: ['2,2', '2,3', '3,2'],
        found: ['3,3'],
        say: { at: '3,3', text: '1 + min(2, 3, 1) = 2' },
      },
      facts: makeFacts(4, 2),
      lines: [11],
    },
    {
      label: 'Which two changes',
      kind: 'Trace back',
      body: [
        'Walk back from the corner, each time to the cell the answer came from. A step left is an insert, a step up a delete, a diagonal step a match or a replace.',
        'Left: insert T. Then two matches, A and E. Then up: delete S. Two changes, and the table has said which.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n × m) for words of length n and m.',
      },
      state: {
        values: tablePrefix(3),
        found: TRACE_PATH,
        dim: TRACE_DIM,
        say: { at: '2,1', text: 'delete S, insert T' },
      },
      facts: makeFacts(4, 2, 'SEA → EA → EAT'),
    },
  ],
};
