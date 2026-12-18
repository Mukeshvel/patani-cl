import { createArrayScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const INDICES = [7, 6, 5, 4, 3, 2, 1, 0];
const VALUES = Object.fromEntries([
  ...[1, 3, 4, 5, 6].map((i) => [`a${i}`, 1]),
  ...[3, 4, 5].map((i) => [`b${i}`, 1]),
]);
const setA = (...members) => INDICES.map((i) => (members.includes(i) ? `a${i}` : null));
const setB = (...members) => INDICES.map((i) => (members.includes(i) ? [`b${i}`] : []));
const cellFor = (bit) => 7 - bit;
const idsA = (...members) => members.map((i) => `a${i}`);

const PSEUDOCODE = `
contains(set, k):
    return bit k of set is on

add(set, k):
    switch bit k on

intersection(a, b):
    return a AND b

union(a, b):
    return a OR b

difference(a, b):
    return a AND (NOT b)
`;

const makeChips = (items) =>
  items.length ? items.map((t) => ({ text: t })) : [{ text: 'empty', tone: 'quiet' }];

const makeFacts = (a, b, op, result, note) => ({
  rows: [
    { label: 'A', chips: makeChips(a) },
    { label: 'B', chips: b ? makeChips(b) : [{ text: 'not yet', tone: 'quiet' }] },
    { label: 'Operation', value: op },
    { label: 'Result', chips: makeChips(result), active: true },
  ],
  note,
});

export const bitsetsLesson = {
  id: 'bitsets',
  title: 'Bitsets',
  createScene: (container) =>
    createArrayScene(container, {
      values: VALUES,
      cells: 8,
      face: (i) => INDICES[i],
      behind: { cells: 8, face: (i) => INDICES[i] },
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The sets')],
  steps: [
    {
      label: 'A set in a single number',
      kind: 'Concept',
      body: [
        'To store a set of small numbers, give every possible member one bit: on if it is in the set, off if it is not. The cells are numbered 7 down to 0.',
        'This row is the set {1, 3, 4}. Is 3 in it? Look at bit 3. No hashing, and no searching.',
      ],
      state: {
        key: 's1',
        row: setA(1, 3, 4),
        piles: setB(),
        say: { over: cellFor(3), text: '3 is in the set' },
      },
      facts: makeFacts([1, 3, 4], null, 'contains 3?', ['yes']),
      lines: [1, 2],
    },
    {
      label: 'Add, remove, look up',
      kind: 'Step',
      body: [
        'These are the mask operations again. Adding 6 means switching bit 6 on. Removing a member switches its bit off. Asking is testing a bit.',
        'Each is O(1), and all eight possible members fit in one byte.',
      ],
      state: {
        key: 's2',
        row: setA(1, 3, 4, 6),
        piles: setB(),
        lit: ['a6'],
        say: { over: cellFor(6), text: 'add 6' },
      },
      facts: makeFacts([1, 3, 4, 6], null, 'add 6', [1, 3, 4, 6]),
      lines: [4, 5],
    },
    {
      label: 'A second set',
      kind: 'Setup',
      body: [
        'Behind is another set, B = {3, 4, 5}. Combining two sets usually means walking through the members of both.',
        'Here each set is just a number, and the two rows line up bit for bit.',
      ],
      state: { key: 's3', row: setA(1, 3, 4, 6), piles: setB(3, 4, 5) },
      facts: makeFacts([1, 3, 4, 6], [3, 4, 5], '–', []),
    },
    {
      label: 'Intersection is AND',
      kind: 'Combine',
      body: [
        'Which members are in <em>both</em>? AND the two numbers. A bit survives only where both rows have a block.',
        '1 and 6 drop out, leaving {3, 4}. Every member was handled at once, by one instruction.',
      ],
      state: {
        key: 's4',
        row: setA(3, 4),
        piles: setB(3, 4, 5),
        found: [...idsA(3, 4), 'b3', 'b4'],
        say: { over: cellFor(3), text: 'in both' },
      },
      facts: makeFacts([1, 3, 4, 6], [3, 4, 5], 'A AND B', [3, 4]),
      lines: [7, 8],
    },
    {
      label: 'Union is OR',
      kind: 'Combine',
      body: [
        'Put A back as it was. Which members are in <em>either</em> set? OR the two numbers: a bit is on if it is on in A or in B.',
        '5 arrives from B, giving {1, 3, 4, 5, 6}. Taking B’s members <em>out</em> of A is A AND (NOT B).',
      ],
      state: {
        key: 's5',
        row: setA(1, 3, 4, 5, 6),
        piles: setB(3, 4, 5),
        found: idsA(1, 3, 4, 5, 6),
        say: { over: cellFor(5), text: 'from B' },
      },
      facts: makeFacts([1, 3, 4, 6], [3, 4, 5], 'A OR B', [1, 3, 4, 5, 6]),
      lines: [10, 11],
    },
    {
      label: 'When the members are small numbers',
      kind: 'Result',
      body: [
        'A real bitset is an array of 64-bit words. A set over a million possible members is about 16,000 words, and a union is 16,000 ORs.',
        'It only works when members are small whole numbers, or can be numbered. A Bloom filter is built on one; so are the “visited” marks of a graph search and the sieve for finding primes.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1) per member. O(n ÷ 64) to combine two whole sets of n possible members.',
      },
      state: { key: 's6', row: setA(1, 3, 4, 5, 6), piles: setB(3, 4, 5) },
      facts: makeFacts([1, 3, 4, 6], [3, 4, 5], 'A OR B', [1, 3, 4, 5, 6]),
    },
  ],
};
