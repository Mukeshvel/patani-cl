import { createArrayStripScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const VALUES = { cat: 'cat', fox: 'fox', dog: 'dog', bee: 'bee' };
const makePiles = (entries) => Array.from({ length: 8 }, (_, i) => (entries[i] ? [entries[i]] : []));

const PSEUDOCODE = `
put(key):
    if too many buckets are in use:
        grow()
    store key at bucket[hash(key) mod size]

grow():
    make a table twice the size
    for each key in the old table:
        put it at its bucket in the new one    // a different bucket
    let the old table go
`;

const makeFacts = (used, cap, note) => ({
  rows: [
    { label: 'Buckets in use', detail: `of ${cap}`, value: used, meter: used / cap, active: true },
    { label: 'Load factor', value: (used / cap).toFixed(2) },
  ],
  note,
});

export const resizingLesson = {
  id: 'resizing',
  title: 'Resizing & Rehashing',
  createScene: (container) => createArrayStripScene(container, { values: VALUES, cells: 4, behind: { cells: 8 } }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('How full')],
  steps: [
    {
      label: 'A table filling up',
      kind: 'Problem',
      body: [
        'The table in front has four buckets and three keys: cat in 0, fox in 1, dog in 2. It is three-quarters full.',
        'How full a table is, keys divided by buckets, is its <strong>load factor</strong>. The row behind is a table twice the size, not yet in use.',
      ],
      state: { key: 'h1', row: ['cat', 'fox', 'dog', null] },
      facts: makeFacts(3, 4),
    },
    {
      label: 'Collisions get likelier',
      kind: 'Problem',
      body: [
        'Store bee. Its letters add up to 300, and 300 mod 4 is 0: where cat already is.',
        'With three of four buckets taken, a new key has a three-in-four chance of colliding. Chains lengthen, probes wander, and lookups stop being O(1).',
      ],
      state: {
        key: 'h2',
        row: ['cat', 'fox', 'dog', null],
        lit: ['cat'],
        say: { over: 0, text: 'bee wants bucket 0 too' },
      },
      facts: makeFacts(3, 4, 'Past about 0.7 it is time to grow.'),
      lines: [2, 3],
    },
    {
      label: 'Move to a bigger table',
      kind: 'Rehash',
      body: [
        'So the table grows: twice the buckets. But the keys cannot just be copied across. A key’s bucket depends on the table size, so every one has to be <strong>rehashed</strong>.',
        'cat: 312 mod 8 = 0. fox: 333 mod 8 = 5. dog: 314 mod 8 = 2. fox has moved from bucket 1 to bucket 5.',
      ],
      state: {
        key: 'h3',
        after: 'h2',
        row: [null, null, null, null],
        piles: makePiles({ 0: 'cat', 5: 'fox', 2: 'dog' }),
        script: [{ hop: 'cat' }, { hop: 'fox' }, { hop: 'dog' }],
      },
      facts: makeFacts(3, 8),
      lines: [6, 7, 8, 9],
    },
    {
      label: 'Room again',
      kind: 'Result',
      body: [
        'Now bee: 300 mod 8 = 4. Bucket 4 is free. The collision has gone, because the same keys are spread over twice as many buckets.',
      ],
      state: {
        key: 'h4',
        row: [null, null, null, null],
        piles: makePiles({ 0: 'cat', 5: 'fox', 2: 'dog', 4: 'bee' }),
        lit: ['bee'],
      },
      facts: makeFacts(4, 8),
      lines: [4],
    },
    {
      label: 'Expensive, but rare',
      kind: 'Cost',
      body: [
        'A resize touches every key, so that one insert costs O(n). But the table doubles each time, so resizes come twice as far apart as the table grows.',
        'Spread over all the inserts, the extra work averages out to a constant: the insert is O(1) <strong>amortized</strong>. It is the same argument as for a dynamic array.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1) amortized per insert, with an occasional O(n) pause.',
      },
      state: {
        key: 'h5',
        row: [null, null, null, null],
        piles: makePiles({ 0: 'cat', 5: 'fox', 2: 'dog', 4: 'bee' }),
        found: ['cat', 'fox', 'dog', 'bee'],
      },
      facts: makeFacts(4, 8, 'Half full: comfortable.'),
    },
  ],
};
