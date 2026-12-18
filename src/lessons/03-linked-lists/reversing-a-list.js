import { createPointerListScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const SCENE_CFG = {
  labels: { a: '12', b: '20', c: '27', d: '33' },
  lead: 110,
  cursors: { prev: {}, cur: { tone: 'tag--coral' }, next: {} },
};

const makeNext = (a, b, c, d) => ({ a, b, c, d });

const PSEUDOCODE = `
reverse(head):
    prev ← nothing
    cur ← head
    while cur is not nothing:
        next ← cur.next      // remember the rest
        cur.next ← prev      // turn the pointer round
        prev ← cur           // step along
        cur ← next
    return prev              // the new head
`;

const makeFacts = (turned, todo, note) => ({
  rows: [
    { label: 'Turned round', value: turned, active: turned !== 'nothing yet' },
    { label: 'Still to do', value: todo },
  ],
  note,
});

export const reversingAListLesson = {
  id: 'reversing-a-list',
  title: 'Reversing a List',
  createScene: (container) => createPointerListScene(container, SCENE_CFG),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Two halves')],
  steps: [
    {
      label: 'Turn every pointer round',
      kind: 'Problem',
      body: [
        'This list reads 12, 20, 27, 33. Reverse it, so it reads 33, 27, 20, 12.',
        'With an array you would swap values. With a linked list the nodes can stay exactly where they are: only the <strong>pointers</strong> need to turn round.',
      ],
      state: { next: makeNext('b', 'c', 'd', null), head: 'a', flow: true },
      facts: makeFacts('nothing yet', '12 → 20 → 27 → 33'),
    },
    {
      label: 'Three cursors',
      kind: 'Setup',
      body: [
        'Turning 12’s pointer round would cut off the rest of the list, so first take hold of it: <em>next</em> remembers the node after <em>cur</em>.',
        '<em>prev</em> is what cur should point at instead. For the first node that is nothing at all: it will be the new end.',
      ],
      note: {
        title: 'Watch out',
        icon: 'alert',
        text: 'Forget to save next and the rest of the list is unreachable the moment you rewrite the pointer.',
      },
      state: {
        next: makeNext('b', 'c', 'd', null),
        head: 'a',
        cursors: { prev: 'before', cur: 'a', next: 'b' },
      },
      facts: makeFacts('nothing yet', '12 → 20 → 27 → 33'),
      lines: [2, 3, 5],
    },
    {
      label: 'Turn the pointer',
      kind: 'Rewrite',
      body: [
        'Now it is safe. <strong>cur.next ← prev</strong>: 12 stops pointing at 20 and points back at nothing.',
        'The list is in two pieces for the moment, and the cursors are holding one end of each.',
      ],
      state: {
        next: makeNext(null, 'c', 'd', null),
        head: 'a',
        cursors: { prev: 'before', cur: 'a', next: 'b' },
        fresh: ['a'],
      },
      facts: makeFacts('12', '20 → 27 → 33'),
      lines: [6],
    },
    {
      label: 'Step along',
      kind: 'Advance',
      body: [
        'All three cursors move one node on: prev takes cur’s place, cur takes next’s, and next looks one further.',
        'Everything behind cur is already reversed. Everything from cur onwards is untouched.',
      ],
      state: {
        next: makeNext(null, 'c', 'd', null),
        head: 'a',
        cursors: { prev: 'a', cur: 'b', next: 'c' },
      },
      facts: makeFacts('12', '20 → 27 → 33'),
      lines: [7, 8, 5],
    },
    {
      label: 'Again',
      kind: 'Rewrite',
      body: [
        'The same two moves. 20’s pointer swings back to 12, then the cursors step along.',
        'One node joins the reversed part each time.',
      ],
      state: {
        next: makeNext(null, 'a', 'd', null),
        head: 'a',
        cursors: { prev: 'b', cur: 'c', next: 'd' },
        fresh: ['b'],
      },
      facts: makeFacts('20 → 12', '27 → 33'),
      lines: [5, 6, 7, 8],
    },
    {
      label: 'And again',
      kind: 'Rewrite',
      body: ['27 now points back at 20. Looking ahead, next finds nothing after 33: one node to go.'],
      state: {
        next: makeNext(null, 'a', 'b', null),
        head: 'a',
        cursors: { prev: 'c', cur: 'd', next: 'after' },
        fresh: ['c'],
      },
      facts: makeFacts('27 → 20 → 12', '33'),
      lines: [5, 6, 7, 8],
    },
    {
      label: 'Off the end',
      kind: 'Rewrite',
      body: [
        '33 turns to point at 27, and cur steps off the end of the list. There is nothing left to turn round, so the loop stops.',
        'prev is standing on 33: the last node that was handled.',
      ],
      state: {
        next: makeNext(null, 'a', 'b', 'c'),
        head: 'a',
        cursors: { prev: 'd', cur: 'after' },
        fresh: ['d'],
      },
      facts: makeFacts('33 → 27 → 20 → 12', 'nothing'),
      lines: [4, 6, 7, 8],
    },
    {
      label: 'A new head',
      kind: 'Result',
      body: [
        'One thing is still wrong: head points at 12, which is now the end. Move it to where prev is.',
        'The list reads 33, 27, 20, 12. No node moved and none was copied: one pass, and three cursors of extra memory.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) time, O(1) extra space.',
      },
      state: { next: makeNext(null, 'a', 'b', 'c'), head: 'd', flow: true },
      facts: makeFacts('33 → 27 → 20 → 12', 'nothing', 'Reversed in place.'),
      lines: [9],
    },
  ],
};
