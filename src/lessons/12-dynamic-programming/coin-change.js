import { createGridScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const FEWEST = [0, 1, 2, 1, 1, 2, 2, 2];
const prefixValues = (count) => Object.fromEntries(FEWEST.slice(0, count).map((v, i) => [`0,${i}`, v]));

const PSEUDOCODE = `
fewest_coins(coins, amount):
    fewest[0] ← 0
    for a from 1 to amount:
        fewest[a] ← 1 + the smallest of fewest[a − c],
            over every coin c that is not bigger than a
    return fewest[amount]
`;

const makeFacts = (amount, fewest, note) => ({
  rows: [
    { label: 'Coins', chips: [1, 3, 4].map((c) => ({ text: c })) },
    { label: 'Amount', value: amount },
    { label: 'Fewest coins', value: fewest, active: true },
  ],
  note,
});

export const coinChangeLesson = {
  id: 'coin-change',
  title: 'Coin Change',
  createScene: (container) =>
    createGridScene(container, {
      rows: 1,
      cols: 8,
      across: ['0', '1', '2', '3', '4', '5', '6', '7'],
      down: ['fewest'],
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Making change')],
  steps: [
    {
      label: 'When greedy goes wrong',
      kind: 'Problem',
      body: [
        'With coins worth 1, 3 and 4, what is the fewest needed to make 6? The obvious method, biggest coin first, gives 4 + 1 + 1: three coins. But 3 + 3 does it in two.',
        'Being greedy does not always work. Dynamic programming does: work out the answer for every smaller amount first. Making 0 takes no coins.',
      ],
      state: { values: prefixValues(1) },
      facts: makeFacts(0, 0),
      lines: [2],
    },
    {
      label: 'Build up from below',
      kind: 'Fill',
      body: [
        'For 1 and 2, only the 1-coin fits. So the answer is one coin plus the answer for one less.',
      ],
      state: {
        values: prefixValues(3),
        lit: ['0,1'],
        say: { at: '0,2', text: '1 + 1 = 2' },
      },
      facts: makeFacts(2, 2),
      lines: [3, 4],
    },
    {
      label: 'Try every last coin',
      kind: 'Decision',
      body: [
        'For 3 there is a choice. If the last coin is a 1, the rest is 2, which needs two coins: three in all. If the last coin is a 3, the rest is 0: one coin.',
        'Whatever the best way is, it ends with <em>some</em> coin. Try each, and keep the best.',
      ],
      state: {
        values: prefixValues(4),
        lit: ['0,0', '0,2'],
        found: ['0,3'],
        say: { at: '0,3', text: 'min(1 + 2, 1 + 0) = 1' },
      },
      facts: makeFacts(3, 1),
      lines: [4, 5],
    },
    {
      label: 'Each cell reads back',
      kind: 'Fill',
      body: [
        '4 is a single coin. 5 looks back by 1, by 3 and by 4, at the cells for 4, 2 and 1, and takes the smallest: 4 and then 1.',
        'Every cell is filled the same way, from cells already known.',
      ],
      state: {
        values: prefixValues(6),
        lit: ['0,4', '0,2', '0,1'],
        say: { at: '0,5', text: '1 + 1 = 2' },
      },
      facts: makeFacts(5, 2),
      lines: [4, 5],
    },
    {
      label: 'The case greedy missed',
      kind: 'Fill',
      body: [
        '6 looks back at 5, 3 and 2, which need 2, 1 and 2 coins. The best is through 3: one more coin makes two. That is 3 + 3.',
        'Nothing was assumed about which coin is best. Every option was simply checked.',
      ],
      state: {
        values: prefixValues(7),
        lit: ['0,5', '0,3', '0,2'],
        found: ['0,6'],
        say: { at: '0,6', text: 'min(3, 2, 3) = 2' },
      },
      facts: makeFacts(6, 2, 'Greedy would have used three.'),
      lines: [4, 5],
    },
    {
      label: 'Any amount',
      kind: 'Result',
      body: [
        '7 is two coins as well, 3 + 4. The table can go on as far as is needed.',
        'A greedy choice is quick and sometimes wrong. A table of subproblems is a little slower and always right.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(amount × number of coins).',
      },
      state: { values: prefixValues(8), found: ['0,7'] },
      facts: makeFacts(7, 2),
      lines: [6],
    },
  ],
};
