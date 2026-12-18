import { createTreeScene } from '../../engine/tree.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const PATHS = [
  '',
  'L',
  'R',
  'LL',
  'LR',
  'RL',
  'RR',
  'LLL',
  'LLR',
  'LRL',
  'LRR',
  'RLL',
  'RLR',
  'RRL',
  'RRR',
];
const subsetLabel = (path) => [...path].map((ch, i) => (ch === 'L' ? 'ABC'[i] : '')).join('') || '∅';
const LABELS = Object.fromEntries(PATHS.map((p, i) => [`s${i}`, subsetLabel(p)]));
const treePrefix = (count) => Object.fromEntries(PATHS.slice(0, count).map((p, i) => [`s${i}`, p]));
const LEAVES = PATHS.map((p, i) => (p.length === 3 ? `s${i}` : null)).filter(Boolean);
const SPREAD_INIT = [192.5, 96.25];
const SPREAD_FULL = [220, 110, 68.75];

const PSEUDOCODE = `
subsets(items, chosen so far):
    if no items are left:
        record chosen
        return
    take the next item
    subsets(the rest, chosen + that item)
    put it back                    // undo the choice
    subsets(the rest, chosen)
`;

const makeFacts = (decided, found, note) => ({
  rows: [
    { label: 'Items decided', detail: 'of A, B, C', value: decided },
    { label: 'Subsets found', value: found, active: true },
  ],
  note,
});

export const subsetsLesson = {
  id: 'subsets',
  title: 'Subsets',
  createScene: (container) =>
    createTreeScene(container, { labels: LABELS, spread: SPREAD_INIT, room: SPREAD_FULL }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Choices made')],
  steps: [
    {
      label: 'Every possible choice',
      kind: 'Problem',
      body: [
        'List every subset of A, B, C: every way of choosing some, all or none of them. Many problems come down to this: try every combination, and keep the ones that work.',
        '<strong>Backtracking</strong> is the organised way to do it. Start with nothing chosen.',
      ],
      state: { tree: treePrefix(1), say: { at: 's0', text: 'nothing chosen yet' } },
      facts: makeFacts(0, 0),
    },
    {
      label: 'One decision at a time',
      kind: 'Choose',
      body: [
        'Take the first item and make one decision about it: is A in, or out? Each answer leads somewhere different.',
        'Going left means taking it. Going right means leaving it.',
      ],
      state: { tree: treePrefix(3), lit: ['s1', 's2'] },
      facts: makeFacts(1, 0),
      lines: [5, 6, 8],
    },
    {
      label: 'A tree of choices',
      kind: 'Choose',
      body: [
        'From each of those, decide about B in the same way. Then C. Every decision doubles the number of ways things could have gone.',
      ],
      state: { tree: treePrefix(7) },
      facts: makeFacts(2, 0),
    },
    {
      label: 'The leaves are the answers',
      kind: 'Result',
      body: [
        'After three decisions there is nothing left to decide. Each leaf is one complete set of choices: one subset. There are eight, from ABC to the empty set.',
        'No subset is missed and none appears twice, because every leaf is reached by a different run of decisions.',
      ],
      state: { tree: treePrefix(15), spread: SPREAD_FULL, found: LEAVES },
      facts: makeFacts(3, 8),
      lines: [2, 3],
    },
    {
      label: 'Walking it: go back and try again',
      kind: 'Backtrack',
      body: [
        'The tree is never built in memory. A recursive function walks it depth first: go down taking items until a leaf, record it, then step <strong>back</strong> one decision, undo it, and take the other branch.',
        'That step back is the backtrack. Only the current path is ever held.',
      ],
      note: {
        title: 'Cost',
        icon: 'alert',
        text: 'n items have 2ⁿ subsets. Backtracking pays off when whole branches can be ruled out early, as in the next lesson.',
      },
      state: { tree: treePrefix(15), spread: SPREAD_FULL, tour: 'pre' },
      facts: makeFacts(3, 8, 'Numbered in the order they are reached.'),
      lines: [5, 6, 7, 8],
    },
  ],
};
