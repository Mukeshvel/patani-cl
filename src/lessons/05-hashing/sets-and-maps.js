import { HASH_KEYS, createHashTableScene, queryKey } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const TABLE_BASE = { 4: ['cat'], 6: ['dog'], 2: ['owl'] };
const KEYS = {
  cat: HASH_KEYS.cat,
  dog: HASH_KEYS.dog,
  owl: HASH_KEYS.owl,
  ant: HASH_KEYS.ant,
  qdog: queryKey('dog'),
  qcat: queryKey('cat'),
  qdog2: queryKey('dog'),
};
const COUNTS = { cat: '2', dog: '1', owl: '5' };

const PSEUDOCODE = `
seen ← an empty set
for each animal that goes by:
    if seen has it: skip it
    else: add it to seen

count ← an empty map
for each animal that goes by:
    if count has it: count[animal] ← count[animal] + 1
    else: count[animal] ← 1
`;

const makeFacts = (kind, chips, note) => ({
  rows: [
    { label: 'This is a', value: kind, active: true },
    { label: 'It holds', chips: chips.map((text) => ({ text })) },
  ],
  note,
});

export const setsAndMapsLesson = {
  id: 'sets-and-maps',
  title: 'Sets & Maps',
  createScene: (container) => createHashTableScene(container, { keys: KEYS, cells: 7 }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('What is stored')],
  steps: [
    {
      label: 'A set',
      kind: 'Concept',
      body: [
        'You rarely build a hash table yourself. You use the two things made from one. The first is a <strong>set</strong>: a collection of keys and nothing else.',
        'A set answers one question, fast: “is this in here?”. It has no order and no positions.',
      ],
      state: { table: TABLE_BASE },
      facts: makeFacts('set', ['cat', 'dog', 'owl']),
    },
    {
      label: 'Is it in?',
      kind: 'Set',
      body: [
        'Has a dog been seen? Hash the key, look in its bucket: yes.',
        'That is the lookup from the hash table lesson, and it is the whole of what a set is for.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1) on average, where searching a list is O(n).',
      },
      state: {
        table: TABLE_BASE,
        tray: 'qdog',
        look: { path: [[6, 0]], found: true, note: 'yes' },
      },
      facts: makeFacts('set', ['cat', 'dog', 'owl']),
      lines: [3],
    },
    {
      label: 'No duplicates',
      kind: 'Set',
      body: [
        'Add cat again. It hashes to the bucket where cat already is, so there is nothing to do.',
        'A set holds each key once, however often it is added. Pour a list into a set and the repeats are gone.',
      ],
      state: {
        table: TABLE_BASE,
        tray: 'qcat',
        look: { path: [[4, 0]], found: true, note: 'already here' },
      },
      facts: makeFacts('set', ['cat', 'dog', 'owl'], 'Still three keys.'),
      lines: [3, 4],
    },
    {
      label: 'A map',
      kind: 'Concept',
      body: [
        'The second is a <strong>map</strong> (also called a dictionary): the same table, with a <strong>value</strong> kept beside each key.',
        'The key says which bucket. The value rides along with it. Here each animal carries how many times it has been seen.',
      ],
      state: { table: TABLE_BASE, values: COUNTS },
      facts: makeFacts('map', ['cat → 2', 'dog → 1', 'owl → 5']),
    },
    {
      label: 'Update a value',
      kind: 'Map',
      body: [
        'Another dog goes by. Find dog by its key, read its value, write back one more.',
        'Only the value changed. The key is still in the same bucket, because its hash has not changed.',
      ],
      state: {
        table: TABLE_BASE,
        values: { ...COUNTS, dog: '2' },
        tray: 'qdog2',
        look: { path: [[6, 0]], found: true, note: 'dog: 1 → 2' },
      },
      facts: makeFacts('map', ['cat → 2', 'dog → 2', 'owl → 5']),
      lines: [8],
    },
    {
      label: 'Count anything',
      kind: 'Pattern',
      body: [
        'An ant, never seen before: it goes in with a count of 1. Those two cases, “seen it” and “new”, are the whole loop.',
        'This is how words in a book are counted, how votes are tallied, how duplicates are found. One pass over the data, one quick step per item.',
      ],
      note: {
        title: 'Rule of thumb',
        text: 'Need “have I seen this?”: a set. Need “what goes with this?”: a map.',
      },
      state: {
        table: { ...TABLE_BASE, 1: ['ant'] },
        values: { ...COUNTS, dog: '2', ant: '1' },
      },
      facts: makeFacts('map', ['cat → 2', 'dog → 2', 'owl → 5', 'ant → 1']),
      lines: [9],
    },
  ],
};
