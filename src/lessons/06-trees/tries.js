import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const SPREAD = [220, 110, 68.75];
const LABELS = { root: '·', c: 'C', a: 'A', t: 'T', r: 'R', d: 'D', o: 'O', g: 'G' };

const TREE_CAT = { root: '', c: 'L', a: 'LL', t: 'LLL' };
const TREE_CAR = { ...TREE_CAT, r: 'LLR' };
const TREE_ALL = { ...TREE_CAR, d: 'R', o: 'RR', g: 'RRR' };

const PSEUDOCODE = `
insert(word):
    node ← root
    for each letter in word:
        if node has no child for it: add one
        node ← that child
    mark node as the end of a word

contains(word):
    node ← root
    for each letter in word:
        if node has no child for it: return no
        node ← that child
    return whether node is marked
`;

const makeFacts = (words, letters, note) => ({
  rows: [
    { label: 'Words stored', chips: words.map((w) => ({ text: w })) },
    { label: 'Letters stored', value: letters, detail: `of ${words.join('').length} written out` },
  ],
  note,
});

export const triesLesson = {
  id: 'tries',
  title: 'Tries',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: SPREAD }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('What is stored')],
  steps: [
    {
      label: 'One letter per node',
      kind: 'Concept',
      body: [
        'A <strong>trie</strong> (say “try”) stores words by spelling them out down a tree, one letter per node. A word is a path from the root.',
        'Here is CAT. The last letter is marked: that mark says “a word ends here”.',
      ],
      note: {
        title: 'Picture it',
        text: 'The way a dictionary’s page headers narrow down: C, then CA, then CAT.',
      },
      state: { tree: TREE_CAT, ends: ['t'] },
      facts: makeFacts(['cat'], 3),
      lines: [2, 3, 4, 5, 6],
    },
    {
      label: 'Shared beginnings',
      kind: 'Insert',
      body: [
        'Add CAR. Walk down from the root: C is already there, and so is A. Only R is new.',
        'Words that start the same way share their first nodes. The beginning is stored once, however many words use it.',
      ],
      state: {
        tree: TREE_CAR,
        ends: ['t', 'r'],
        walk: ['root', 'c', 'a'],
        notes: ['', 'C: already here', 'A: already here'],
        lit: ['r'],
      },
      facts: makeFacts(['cat', 'car'], 4),
      lines: [3, 4, 5],
    },
    {
      label: 'A word inside a word',
      kind: 'Insert',
      body: [
        'Add DO and DOG. Nothing starts with D yet, so a new branch grows from the root.',
        'Both O and G are marked. DO ends at O even though the path carries on: the mark, not the end of the branch, is what makes it a word.',
      ],
      state: { tree: TREE_ALL, ends: ['t', 'r', 'o', 'g'] },
      facts: makeFacts(['cat', 'car', 'do', 'dog'], 7),
      lines: [4, 6],
    },
    {
      label: 'Look a word up',
      kind: 'Search',
      body: [
        'Is DOG in there? Follow D, O, G from the root. The path exists and ends on a marked node: yes.',
        'Three letters, three steps. It makes no difference whether the trie holds four words or four million.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(length of the word). The number of words stored does not come into it.',
      },
      state: {
        tree: TREE_ALL,
        ends: ['t', 'r', 'o', 'g'],
        walk: ['root', 'd', 'o', 'g'],
        notes: ['', 'D', 'O', 'G: a word ends here'],
        found: ['g'],
      },
      facts: makeFacts(['cat', 'car', 'do', 'dog'], 7),
      lines: [9, 10, 11, 12, 13],
    },
    {
      label: 'A path is not a word',
      kind: 'Search',
      body: [
        'Is CA in there? C, then A: the path exists. But A is not marked, so no word ends there.',
        'CA is not a word in this trie. It is a <strong>prefix</strong>: the start of words that are.',
      ],
      state: {
        tree: TREE_ALL,
        ends: ['t', 'r', 'o', 'g'],
        walk: ['root', 'c', 'a'],
        notes: ['', 'C', 'A: no word ends here'],
      },
      facts: makeFacts(['cat', 'car', 'do', 'dog'], 7),
      lines: [13],
    },
    {
      label: 'Everything that starts with…',
      kind: 'Result',
      body: [
        'And that is what a trie is best at. Walk to the end of a prefix, and every word that starts with it is in the subtree below: CAT and CAR.',
        'A hash table can tell you whether CAT is stored. It cannot tell you what begins with CA without checking every key.',
      ],
      note: {
        title: 'Where you meet them',
        text: 'Autocomplete, spell checkers, the routing tables that send packets across the internet.',
      },
      state: {
        tree: TREE_ALL,
        ends: ['t', 'r', 'o', 'g'],
        lit: ['c', 'a'],
        found: ['t', 'r'],
        dim: ['d', 'o', 'g'],
        say: { at: 'a', text: 'starts with CA' },
      },
      facts: makeFacts(['cat', 'car'], 7, 'The two words under C, A.'),
    },
  ],
};
