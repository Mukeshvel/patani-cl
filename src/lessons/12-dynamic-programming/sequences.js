import { createGridScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const TABLE = [
  [0, 0, 0, 0, 0],
  [0, 0, 0, 1, 1],
  [0, 1, 1, 1, 1],
  [0, 1, 2, 2, 2],
];
const tablePrefix = (rows) =>
  Object.fromEntries(TABLE.slice(0, rows).flatMap((row, r) => row.map((v, c) => [`${r},${c}`, v])));
const ALL_KEYS = Object.keys(tablePrefix(4));
const withoutKeys = (...keep) => ALL_KEYS.filter((k) => !keep.includes(k));

const PSEUDOCODE = `
longest_common(a, b):
    same[0][any j] ← 0,  same[any i][0] ← 0
    for i from 1 to length of a:
        for j from 1 to length of b:
            if a[i] = b[j]:
                same[i][j] ← same[i − 1][j − 1] + 1
            else:
                same[i][j] ← the larger of
                    same[i − 1][j] and same[i][j − 1]
    return same[last i][last j]
`;

const makeFacts = (rowsFilled, best, note) => ({
  rows: [
    { label: 'First word', value: 'TAN' },
    { label: 'Second word', value: 'ANTS' },
    { label: 'Rows filled', detail: 'of 4', value: rowsFilled, meter: rowsFilled / 4 },
    { label: 'Longest so far', value: best, active: true },
  ],
  note,
});

export const sequencesLesson = {
  id: 'sequences',
  title: 'Sequences',
  createScene: (container) =>
    createGridScene(container, {
      rows: 4,
      cols: 5,
      across: ['–', 'A', 'N', 'T', 'S'],
      down: ['–', 'T', 'TA', 'TAN'],
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Two words')],
  steps: [
    {
      label: 'What two sequences share',
      kind: 'Problem',
      body: [
        'How alike are TAN and ANTS? One measure is their <strong>longest common subsequence</strong>: the longest run of letters that appears in both, in the same order, though not necessarily side by side. Here it is AN.',
        'The table asks the question of every pair of beginnings: a row for each start of TAN, a column for each start of ANTS. Against an empty word, nothing is shared: 0.',
      ],
      note: {
        title: 'Where you meet it',
        text: 'File comparison, spell checking, matching DNA.',
      },
      state: { values: tablePrefix(1) },
      facts: makeFacts(1, 0),
      lines: [2],
    },
    {
      label: 'When the letters match',
      kind: 'Rule one',
      body: [
        'Row T. Against A and against AN, T matches nothing: 0. Against ANT, the last letters are the same: T and T.',
        'A match extends whatever the two words shared <em>before</em> those letters. That is the cell up and to the left, plus one: 0 + 1.',
      ],
      state: {
        values: tablePrefix(2),
        lit: ['0,2'],
        found: ['1,3'],
        say: { at: '1,3', text: 'T = T: 0 + 1' },
      },
      facts: makeFacts(2, 1),
      lines: [5, 6],
    },
    {
      label: 'When they differ',
      kind: 'Rule two',
      body: [
        'Row TA, column A: a match again, so 1. Now the next cell, TA against AN. The last letters, A and N, differ, so one of them is no help.',
        'Drop one or the other and take the better result: the cell above, or the cell to the left. Here, 1.',
      ],
      state: {
        values: tablePrefix(3),
        lit: ['1,2', '2,1'],
        found: ['2,2'],
        say: { at: '2,2', text: 'A ≠ N: max(0, 1)' },
      },
      facts: makeFacts(3, 1),
      lines: [7, 8, 9],
    },
    {
      label: 'Fill the table',
      kind: 'Fill',
      body: [
        'Row TAN. Against AN, N matches N, and before those letters the words shared 1: so 2. After that the letters differ, and the 2 is carried along.',
        'The bottom-right cell covers both whole words. The longest common subsequence has length 2.',
      ],
      state: {
        values: tablePrefix(4),
        lit: ['2,1'],
        found: ['3,2', '3,4'],
        say: { at: '3,2', text: 'N = N: 1 + 1' },
      },
      facts: makeFacts(4, 2),
      lines: [10],
    },
    {
      label: 'Read the letters back',
      kind: 'Trace back',
      body: [
        'To recover the letters, walk back from the corner. Where the letters differ, step to whichever neighbour holds the same number. Where they match, that letter is part of the answer: step diagonally.',
        'The walk passes two matches, N and then A. Read in order: AN.',
      ],
      state: {
        values: tablePrefix(4),
        found: ['3,4', '3,3', '3,2', '2,1', '1,0'],
        dim: withoutKeys('3,4', '3,3', '3,2', '2,1', '1,0'),
        say: { at: '2,1', text: 'A, then N' },
      },
      facts: makeFacts(4, 'AN'),
    },
    {
      label: 'One pattern, many problems',
      kind: 'Result',
      body: [
        'Twenty cells, each filled by looking at three neighbours. Comparing every subsequence of one word with the other would double with every letter.',
        'Change the rule in the cell and the same table measures other things: the fewest edits to turn one word into another, or the best way to line up two genes.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n × m) for words of length n and m.',
      },
      state: { values: tablePrefix(4), found: ['3,4'] },
      facts: makeFacts(4, 'AN', 'Longest common subsequence: AN.'),
    },
  ],
};
