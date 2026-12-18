import { HASH_KEYS, createHashTableScene, queryKey } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const TABLE_BASE = { 4: ['cat'], 6: ['dog'], 2: ['owl'] };
const TABLE_CHAINED = { ...TABLE_BASE, 6: ['dog', 'bee'] };
const TABLE_PROBED = { ...TABLE_BASE, 5: ['fox'] };

const KEYS = {
  cat: HASH_KEYS.cat,
  dog: HASH_KEYS.dog,
  owl: HASH_KEYS.owl,
  bee: HASH_KEYS.bee,
  fox: HASH_KEYS.fox,
  qbee: queryKey('bee'),
  qfox: queryKey('fox'),
};

const PSEUDOCODE = `
put with chaining(key):
    add key to the list at bucket[hash(key)]

has with chaining(key):
    for each item in the list at bucket[hash(key)]:
        if item = key: return yes
    return no

put with probing(key):
    i ← hash(key)
    while bucket[i] is taken:
        i ← the next bucket
    bucket[i] ← key

has with probing(key):
    i ← hash(key)
    while bucket[i] is taken:
        if bucket[i] = key: return yes
        i ← the next bucket
    return no
`;

const makeFacts = (stored, looked, note) => ({
  rows: [
    { label: 'Keys stored', detail: 'in 7 buckets', value: stored, meter: stored / 7 },
    { label: 'Places looked at', detail: 'for the last request', value: looked, active: true },
  ],
  note,
});

export const collisionHandlingLesson = {
  id: 'collision-handling',
  title: 'Collision Handling',
  createScene: (container) => createHashTableScene(container, { keys: KEYS, cells: 7, rows: 2 }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('How full, how far')],
  steps: [
    {
      label: 'Two keys, one bucket',
      kind: 'Problem',
      body: [
        'Store bee. Its letters add up to 300, and 300 mod 7 is 6. But dog is already in bucket 6.',
        'This is a <strong>collision</strong>. It is not a bug in the hash function: there are far more possible keys than buckets, so some are bound to share.',
      ],
      state: { table: TABLE_BASE, over: { id: 'bee', index: 6 } },
      facts: makeFacts(3, 1, 'Bucket 6 is taken.'),
    },
    {
      label: 'Chaining',
      kind: 'Fix one',
      body: [
        'One answer: let a bucket hold more than one key. Each bucket is the head of a small linked list, and a colliding key is simply added to it.',
        'bee joins the chain at bucket 6, behind dog.',
      ],
      state: { table: TABLE_CHAINED },
      facts: makeFacts(4, 1),
      lines: [1, 2],
    },
    {
      label: 'Looking along a chain',
      kind: 'Lookup',
      body: [
        'To find bee, hash it to bucket 6 as usual, then walk that bucket’s chain comparing keys: dog, no; bee, yes.',
        'Only the keys that collided are checked, never the whole table.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1) to reach the bucket, plus the length of its chain. Short chains keep it fast.',
      },
      state: {
        table: TABLE_CHAINED,
        tray: 'qbee',
        look: { path: [[6, 0], [6, 1]], found: true, note: 'bee: found' },
      },
      facts: makeFacts(4, 2),
      lines: [4, 5, 6, 7],
    },
    {
      label: 'Open addressing',
      kind: 'Fix two',
      body: [
        'The other answer keeps one key per bucket, with no lists. Start again without bee, and store fox: it hashes to 4, where cat already is.',
        'With nowhere to chain, fox must find a different bucket.',
      ],
      state: { table: TABLE_BASE, over: { id: 'fox', index: 4 } },
      facts: makeFacts(3, 1, 'Bucket 4 is taken.'),
      lines: [9, 10],
    },
    {
      label: 'Probe for a free bucket',
      kind: 'Fix two',
      body: [
        'The simplest rule is <strong>linear probing</strong>: try the next bucket along, and the next, until one is free. Bucket 5 is empty, so fox goes there.',
        'It is not where its hash said. That is fine, as long as lookups follow the same rule.',
      ],
      state: { table: TABLE_PROBED, say: { at: [5, 0], text: 'next free bucket' } },
      facts: makeFacts(4, 2),
      lines: [11, 12, 13],
    },
    {
      label: 'Find it the same way',
      kind: 'Lookup',
      body: [
        'Looking for fox: hash to 4, find cat, not it. Move along to 5: fox. An empty bucket would have meant “not stored”.',
        'Either way, the fuller the table, the longer the chains or the probing. So tables watch how full they are, and move everything into a bigger array before it hurts.',
      ],
      note: {
        title: 'Rule of thumb',
        text: 'Keep it under about two-thirds full. Past that, grow and re-hash every key.',
      },
      state: {
        table: TABLE_PROBED,
        tray: 'qfox',
        look: { path: [[4, 0], [5, 0]], found: true, note: 'fox: found' },
      },
      facts: makeFacts(4, 2, 'Four of seven buckets used.'),
      lines: [15, 16, 17, 18, 19],
    },
  ],
};
