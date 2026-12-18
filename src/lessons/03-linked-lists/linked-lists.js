import { createLinkedListScene, createMemoryCard } from './_scene.js';
import { createCodeCard, createStepCard } from '../../ui/cards.js';

const VALUES = { a: '12', b: '27', c: '45', n: '33' };
const OFF_X = { n: 192.5, b: 55 };
const ADDRS = { a: '0x2C', b: '0x58', c: '0x14', n: '0x70' };
const INITIAL_NEXT = { a: 'b', b: 'c', c: null };

const makeMemory = (nextMap, orderList, marks = {}) => ({
  head: ADDRS.a,
  rows: ['c', 'a', 'b', 'n']
    .filter((id) => id in nextMap)
    .map((id) => ({
      addr: ADDRS[id],
      value: VALUES[id],
      next: nextMap[id] ? ADDRS[nextMap[id]] : null,
      order: orderList.includes(id) ? `${orderList.indexOf(id) + 1}` : null,
      mark: marks[id],
    })),
});

const PSEUDOCODE = `
node:
    value
    next → the node after it, or nothing

get(head, k):
    cur ← head
    repeat k times:
        cur ← cur.next
    return cur

insert_after(prev, value):
    node ← a new node holding value
    node.next ← prev.next
    prev.next ← node

delete_after(prev):
    prev.next ← prev.next.next
`;

export const linkedListsLesson = {
  id: 'linked-lists',
  title: 'Singly Linked Lists',
  createScene: (container) => createLinkedListScene(container, VALUES),
  cards: [createStepCard, createMemoryCard, createCodeCard(PSEUDOCODE)],
  steps: [
    {
      label: 'A chain of nodes',
      kind: 'Concept',
      body: [
        'A linked list keeps each value in its own <strong>node</strong>. Next to the value, the node stores a pointer to the node that comes after it.',
        'The list itself only remembers where the first node is: the <strong>head</strong>. The last node points at nothing.',
        'The beads show the order the list is read in: from the head, along one pointer after another.',
      ],
      note: {
        title: 'Picture it',
        text: 'A treasure hunt. Each clue tells you where to find the next one.',
      },
      state: { row: ['a', 'b', 'c'], next: INITIAL_NEXT, head: 'a' },
      memory: makeMemory(INITIAL_NEXT, ['a', 'b', 'c']),
      lines: [1, 2, 3],
    },
    {
      label: 'Follow the pointers',
      kind: 'Traversal',
      body: [
        'Nodes have no index numbers. To reach the third one you start at the head and hop along the pointers, one node at a time.',
        'Look at the table: the nodes are not even next to each other in memory. Only the pointers put them in order.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'Reaching item k takes k hops: O(n). An array jumps straight there.',
      },
      state: {
        row: ['a', 'b', 'c'],
        next: INITIAL_NEXT,
        head: 'a',
        walk: ['a', 'b', 'c'],
      },
      memory: makeMemory(INITIAL_NEXT, ['a', 'b', 'c'], { c: 'here' }),
      lines: [5, 6, 7, 8, 9],
    },
    {
      label: 'A new node',
      kind: 'Insert · 1 of 3',
      body: [
        'Let’s add <strong>33</strong> after 27. First make a node for it.',
        'It can live anywhere in memory. Nothing points at it yet, so it is not part of the list: it hangs off to one side, and the beads go straight past.',
      ],
      note: {
        title: 'Notice',
        text: 'Nobody had to make room for it. The other nodes stay exactly where they are.',
      },
      state: {
        row: ['a', 'b', 'c'],
        off: { n: OFF_X.n },
        next: INITIAL_NEXT,
        head: 'a',
        prev: 'b',
      },
      memory: makeMemory({ ...INITIAL_NEXT, n: null }, ['a', 'b', 'c'], { n: 'new' }),
      lines: [12],
    },
    {
      label: 'Point it forward',
      kind: 'Insert · 2 of 3',
      body: [
        'Copy 27’s pointer into the new node, so that 33 points at 45.',
        'The list still runs 12 → 27 → 45. Nothing is broken, and nothing can see 33 yet.',
      ],
      note: {
        title: 'Order matters',
        icon: 'alert',
        text: 'Do this first. Re-point 27 first and you lose the only way to reach 45.',
      },
      state: {
        row: ['a', 'b', 'c'],
        off: { n: OFF_X.n },
        next: { ...INITIAL_NEXT, n: 'c' },
        head: 'a',
        prev: 'b',
        fresh: ['n'],
      },
      memory: makeMemory({ ...INITIAL_NEXT, n: 'c' }, ['a', 'b', 'c'], { n: 'next' }),
      lines: [13],
    },
    {
      label: 'Re-link',
      kind: 'Insert · 3 of 3',
      body: [
        'Now point 27 at the new node. 33 is part of the list, so it takes its place in line: 12 → 27 → 33 → 45.',
        'The drawing makes room for it, but look at the table: no node changed address. Two pointer writes did it all. An array would have had to move 45 in memory.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1) once you are standing at the spot.',
      },
      state: {
        row: ['a', 'b', 'n', 'c'],
        next: { a: 'b', b: 'n', n: 'c', c: null },
        head: 'a',
        prev: 'b',
        fresh: ['b'],
      },
      memory: makeMemory({ a: 'b', b: 'n', n: 'c', c: null }, ['a', 'b', 'n', 'c'], { b: 'next' }),
      lines: [14],
    },
    {
      label: 'Delete by bypass',
      kind: 'Delete',
      body: [
        'To remove 27, point the node before it straight past it: 12 now points at 33.',
        '27 still points at 33, but nothing points at 27. It drops out of the line, and the list closes up without it.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'One pointer write: O(1), again once you are at the spot.',
      },
      state: {
        row: ['a', 'n', 'c'],
        off: { b: OFF_X.b },
        next: { a: 'n', b: 'n', n: 'c', c: null },
        head: 'a',
        prev: 'a',
        fresh: ['a'],
        dead: ['b'],
      },
      memory: makeMemory({ a: 'n', b: 'n', n: 'c', c: null }, ['a', 'n', 'c'], { a: 'next', b: 'dead' }),
      lines: [17],
    },
    {
      label: 'What you trade',
      kind: 'Recap',
      body: [
        'The unreachable node drifts off to be cleaned up, and the list is 12 → 33 → 45.',
        'Linked lists make adding and removing cheap. They pay for it with slow lookups and one extra pointer per item.',
      ],
      note: {
        title: 'Rule of thumb',
        text: 'Lots of inserting and removing in the middle: linked list. Lots of “give me item k”: array.',
      },
      state: {
        row: ['a', 'n', 'c'],
        next: { a: 'n', n: 'c', c: null },
        head: 'a',
      },
      memory: makeMemory({ a: 'n', n: 'c', c: null }, ['a', 'n', 'c']),
    },
  ],
};
