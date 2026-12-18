import { createArrayScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const VALUES = { a: 'A', b: 'B', c: 'C' };
const makePiles = (...unused) => ['a', 'b', 'c'].map((id) => (unused.includes(id) ? [id] : []));
const hopAll = (...ids) => ids.map((id) => ({ hop: id }));

const PSEUDOCODE = `
permute(arrangement, unused):
    if nothing is unused:
        record the arrangement
        return
    for each item in unused:
        move it onto the end of arrangement   // choose
        permute(arrangement, the rest)        // explore
        move it back                          // un-choose
`;

const makeFacts = (foundList, note) => ({
  rows: [
    {
      label: 'Found so far',
      chips: foundList.length
        ? foundList.map((t) => ({ text: t }))
        : [{ text: 'none yet', tone: 'quiet' }],
      active: true,
    },
    {
      label: 'How many',
      detail: 'of 6',
      value: foundList.length,
      meter: foundList.length / 6,
    },
  ],
  note,
});

export const permutationsLesson = {
  id: 'permutations',
  title: 'Permutations',
  createScene: (container) =>
    createArrayScene(container, {
      values: VALUES,
      cells: 3,
      face: (i) => ['1st', '2nd', '3rd'][i],
      behind: { cells: 3, face: (i) => 'ABC'[i] },
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Arrangements')],
  steps: [
    {
      label: 'Every possible order',
      kind: 'Problem',
      body: [
        'Three letters wait in the row behind. In how many different orders can they be laid out in front? Each order is a <strong>permutation</strong>.',
        'There are 3 choices for the first place, 2 left for the second, 1 for the third: 3 × 2 × 1 = 6. The job is to produce all six without missing or repeating one.',
      ],
      state: { key: 'p1', row: [null, null, null], piles: makePiles('a', 'b', 'c') },
      facts: makeFacts([]),
    },
    {
      label: 'Choose, then choose again',
      kind: 'Step',
      body: [
        'Fill the places from the left, always taking the first unused letter. A goes first. Of what is left, B goes second. Only C remains for the third.',
        'Nothing is unused, so this is a complete arrangement: A B C.',
      ],
      state: {
        key: 'p2',
        after: 'p1',
        row: ['a', 'b', 'c'],
        piles: makePiles(),
        script: hopAll('a', 'b', 'c'),
        found: ['a', 'b', 'c'],
        say: { over: 1, text: 'A B C' },
      },
      facts: makeFacts(['ABC']),
      lines: [5, 6, 7],
    },
    {
      label: 'Undo the last choices',
      kind: 'Backtrack',
      body: [
        'To get a different arrangement, take the last choice back. C comes off, but it was the only option for the third place. So B comes off too.',
        'A stays where it is. The second place still has one option that has not been tried: C.',
      ],
      state: {
        key: 'p3',
        after: 'p2',
        row: ['a', null, null],
        piles: makePiles('b', 'c'),
        script: hopAll('c', 'b'),
        lit: ['a'],
        say: { over: 1, text: 'B is done here: try C' },
      },
      facts: makeFacts(['ABC']),
      lines: [8],
    },
    {
      label: 'Try the next option',
      kind: 'Step',
      body: [
        'C goes second this time, and B is all that is left for the third. A C B.',
        'That is everything that starts with A.',
      ],
      state: {
        key: 'p4',
        after: 'p3',
        row: ['a', 'c', 'b'],
        piles: makePiles(),
        script: hopAll('c', 'b'),
        found: ['a', 'c', 'b'],
        say: { over: 1, text: 'A C B' },
      },
      facts: makeFacts(['ABC', 'ACB']),
      lines: [5, 6, 7],
    },
    {
      label: 'Back all the way',
      kind: 'Backtrack',
      body: [
        'Both options for the second place have been used, so the search backs up past it. Even A comes off.',
        'The first place has two options it has not tried yet.',
      ],
      state: {
        key: 'p5',
        after: 'p4',
        row: [null, null, null],
        piles: makePiles('a', 'b', 'c'),
        script: hopAll('b', 'c', 'a'),
        say: { over: 0, text: 'A is done here: try B' },
      },
      facts: makeFacts(['ABC', 'ACB']),
      lines: [8],
    },
    {
      label: 'A new first letter',
      kind: 'Step',
      body: [
        'B goes first. The rest goes exactly as before, on the letters that are left: A then C gives B A C, and backing up one gives B C A.',
      ],
      state: {
        key: 'p6',
        after: 'p5',
        row: ['b', 'a', 'c'],
        piles: makePiles(),
        script: hopAll('b', 'a', 'c'),
        found: ['b', 'a', 'c'],
        say: { over: 1, text: 'B A C' },
      },
      facts: makeFacts(['ABC', 'ACB', 'BAC'], 'B C A comes next.'),
      lines: [5, 6, 7],
    },
    {
      label: 'Choose, explore, un-choose',
      kind: 'Result',
      body: [
        'With C first come C A B and C B A, and the search is over: six arrangements, each found once.',
        'This is the whole shape of backtracking. Make a choice, follow it as far as it goes, then put things back exactly as they were and make the next choice.',
      ],
      note: {
        title: 'Cost',
        icon: 'alert',
        text: 'n! arrangements. 10 items make 3.6 million; 15 make over a trillion.',
      },
      state: {
        key: 'p7',
        row: ['c', 'b', 'a'],
        piles: makePiles(),
        found: ['c', 'b', 'a'],
      },
      facts: makeFacts(['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']),
    },
  ],
};
