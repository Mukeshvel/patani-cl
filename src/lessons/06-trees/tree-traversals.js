import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const TREE = { a: '', b: 'L', c: 'R', d: 'LL', e: 'LR', f: 'RL', g: 'RR' };
const LABELS = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F', g: 'G' };

const PSEUDOCODE = `
walk(node):
    if node is nothing: return
    visit node             // here: pre-order
    walk(node.left)
    visit node             // here: in-order
    walk(node.right)
    visit node             // here: post-order

level_order(root):
    put root in a queue
    while the queue is not empty:
        take a node from the front, visit it
        put its children at the back
`;

const ORDERS = [
  ['Pre-order', 'A B D E C F G'],
  ['In-order', 'D B E A F C G'],
  ['Post-order', 'D E B F G C A'],
  ['Level-order', 'A B C D E F G'],
];

const makeFacts = (activeIdx, note) => ({
  rows: ORDERS.map(([label, value], idx) => ({
    label,
    value: idx <= activeIdx ? value : '–',
    active: idx === activeIdx,
  })),
  note,
});

export const treeTraversalsLesson = {
  id: 'tree-traversals',
  title: 'Tree Traversals',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: [192.5, 96.25] }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Orders of visiting')],
  steps: [
    {
      label: 'Visit every node',
      kind: 'Problem',
      body: [
        'A list has one obvious order to read it in. A tree does not: at every node there are two ways to go.',
        'A <strong>traversal</strong> is a rule for visiting every node exactly once. There are four standard ones, and they differ only in <em>when</em> each node gets its turn.',
      ],
      state: { tree: TREE },
      facts: makeFacts(-1, 'Seven nodes, many possible orders.'),
    },
    {
      label: 'Pre-order',
      kind: 'Depth first',
      body: [
        'Walk the tree depth first: down the left as far as possible, back up, then down the right.',
        '<strong>Pre-order</strong> counts a node the moment the walk first reaches it, before either subtree. Parents always come before their children.',
      ],
      note: {
        title: 'Good for',
        text: 'Copying a tree, or writing it out: you meet each parent before you need to attach its children.',
      },
      state: { tree: TREE, tour: 'pre' },
      facts: makeFacts(0),
      lines: [3, 4, 6],
    },
    {
      label: 'In-order',
      kind: 'Depth first',
      body: [
        'The walk is exactly the same. Watch the cursor: it takes the same path round the tree.',
        '<strong>In-order</strong> counts a node on the way back up from its left subtree, before going down the right: left, node, right.',
      ],
      note: {
        title: 'Good for',
        text: 'A binary search tree: in-order visits its values from smallest to largest.',
      },
      state: { tree: TREE, tour: 'in' },
      facts: makeFacts(1),
      lines: [4, 5, 6],
    },
    {
      label: 'Post-order',
      kind: 'Depth first',
      body: [
        'Same walk a third time. <strong>Post-order</strong> counts a node only when the walk is leaving it for good, after both subtrees are done.',
        'Children always come before their parent, and the root comes last.',
      ],
      note: {
        title: 'Good for',
        text: 'Deleting a tree, or adding up sizes: a node is handled once everything under it is finished.',
      },
      state: { tree: TREE, tour: 'post' },
      facts: makeFacts(2),
      lines: [4, 6, 7],
    },
    {
      label: 'Level-order',
      kind: 'Breadth first',
      body: [
        'The fourth order does not follow the branches at all. It reads the tree like a page: top level first, each level left to right.',
        'It needs a <strong>queue</strong> to remember whose children are next, where the depth-first walks use the call stack.',
      ],
      note: {
        title: 'Good for',
        text: 'Finding the nearest thing to the root: it reaches closer nodes before farther ones.',
      },
      state: { tree: TREE, tour: 'level' },
      facts: makeFacts(3),
      lines: [9, 10, 11, 12, 13],
    },
  ],
};
