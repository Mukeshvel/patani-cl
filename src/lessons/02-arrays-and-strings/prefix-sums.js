import { SCENE_DEFS } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  BLOCK_PIVOT,
  DROP_PRESET,
  POP_PRESET,
  arrayStrip,
  cellPos,
  cellTopCenter,
  setTagText,
  tagMarkup,
  valueBlockMarkup,
} from '../../engine/shapes.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';
import { WINDOW_BAND } from './_scene.js';

const FRONT_Y = 192.5;
const STAGE_VIEW = [0, 0, 734, 456];
const STAGE_ORIGIN = [311, 66];

function createPrefixSumsScene(container, values) {
  const stage = createStage(container, {
    view: STAGE_VIEW,
    origin: STAGE_ORIGIN,
    floor: -30,
    defs: SCENE_DEFS,
    label: `Isometric diagram of prefix sums: a row of ${values.length} values and a second row of their running totals`,
  });

  const strip = arrayStrip({ cells: values.length });
  const runningTotals = values.map((_, i) => values.slice(0, i + 1).reduce((a, b) => a + b, 0));

  stage.add('totals', { depth: 0, pivot: strip.pivot, markup: strip.markup });
  stage.add('values', { depth: 1, pivot: strip.pivot, markup: strip.markup });
  stage.add('window', {
    className: 'window',
    depth: 2,
    props: { x0: 0, x1: 0, y0: FRONT_Y },
    draw: WINDOW_BAND.draw,
    markup: WINDOW_BAND.markup,
  });

  runningTotals.forEach((val, idx) => {
    stage.add(`t${idx}`, {
      className: 'block',
      depth: 20 + idx,
      pivot: BLOCK_PIVOT,
      markup: valueBlockMarkup(val),
    });
  });

  values.forEach((val, idx) => {
    stage.add(`v${idx}`, {
      className: 'block',
      depth: 60 + idx,
      pivot: BLOCK_PIVOT,
      markup: valueBlockMarkup(val),
    });
  });

  stage.add('name-totals', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: ['running totals'], dx: -118, dy: -46, w: 108, lead: false }),
  });

  stage.add('name-values', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: ['values'], dx: -70, dy: -46, w: 60, lead: false }),
  });

  stage.add('say-totals', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -52, dy: -54, w: 104 }),
    setText: setTagText,
  });

  stage.add('say-values', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -72, dy: -54, w: 144 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const stripDrop = { z: -30, g: -30, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 };

  function buildTargets({ totals = 0, query = null, slow = false, say = '', recap = false }, isIntro) {
    const baseDelay = isIntro ? 640 : 0;
    const valuesDone = isIntro ? baseDelay + (values.length - 1) * 70 + DROP_PRESET.dur : 0;
    const targets = { values: { x: 0, y: FRONT_Y, ...stripDrop } };

    const [qStart, qEnd] = query ?? [-1, -1];
    const inQuery = (i) => i >= qStart && i <= qEnd;
    const totalsEntering = totals > 0 && !isVisible('totals');

    if (totals > 0) {
      targets.totals = { x: 0, y: 0, ...stripDrop, delay: isIntro ? 160 : 0 };
    }

    const totalsStart = valuesDone + (totalsEntering ? 720 : 0);
    let newTotals = 0;

    values.forEach((_, idx) => {
      const id = `v${idx}`;
      const lit = slow && inQuery(idx);
      const liftDelay = lit ? valuesDone + 260 + (idx - qStart) * 260 : 0;
      const dest = {
        ...cellPos(idx, 0, FRONT_Y),
        z: lit ? 12 : 0,
        depth: 60 + idx,
        cls: lit ? 'is-lifted is-active' : '',
      };

      if (isVisible(id)) {
        targets[id] = { ...dest, ease: lit ? 'back' : 'inOut', dur: 380, delay: liftDelay };
      } else {
        const dropIn = { ...dest, z: 0, cls: '', enter: { z: 140 }, ...DROP_PRESET, delay: baseDelay + idx * 70 };
        targets[id] = lit
          ? [dropIn, { ...dest, ease: 'back', dur: 380, delay: Math.max(0, liftDelay - (baseDelay + idx * 70 + DROP_PRESET.dur)) }]
          : dropIn;
      }
    });

    runningTotals.forEach((_, idx) => {
      const id = `t${idx}`;
      if (idx >= totals) return;
      const isRight = !slow && idx === qEnd;
      const isLeftPrev = !slow && query !== null && idx === qStart - 1;
      const lit = isRight || isLeftPrev;
      const dest = {
        ...cellPos(idx),
        z: lit ? 12 : 0,
        depth: 20 + idx,
        cls: isRight ? 'is-lifted is-found' : isLeftPrev ? 'is-lifted is-active' : '',
      };

      if (isVisible(id)) {
        targets[id] = { ...dest, ease: lit ? 'back' : 'inOut', dur: 380, delay: lit ? 200 : 0 };
      } else {
        const delay = totalsStart + newTotals++ * 280;
        const dropIn = { ...dest, z: 0, cls: '', enter: { z: 140 }, ...DROP_PRESET, delay };
        targets[id] = lit ? [dropIn, { ...dest, ease: 'back', dur: 380, delay: 300 }] : dropIn;

        const valTarget = targets[`v${idx}`];
        if (!Array.isArray(valTarget)) {
          targets[`v${idx}`] = {
            ...valTarget,
            fx: [{ type: 'hop', at: delay + DROP_PRESET.dur - 120, amp: 8, dur: 300 }],
          };
        }
      }
    });

    const totalsDone = totalsStart + (newTotals ? (newTotals - 1) * 280 + DROP_PRESET.dur : 0);

    if (query) {
      const span = WINDOW_BAND.span(qStart, qEnd);
      targets.window = {
        ...span,
        y0: FRONT_Y,
        ...(isVisible('window')
          ? { ease: 'inOut', dur: 520 }
          : { from: { x1: span.x0 + 8 }, ease: 'out', dur: 600, delay: valuesDone + 100 }),
      };
    }

    targets['name-values'] = { x: 0, y: FRONT_Y, z: 0, ...POP_PRESET, delay: valuesDone };
    if (totals > 0) {
      targets['name-totals'] = { x: 0, y: 0, z: 0, ...POP_PRESET, delay: totalsEntering ? totalsStart - 200 : valuesDone };
    }

    if (say && query) {
      if (slow) {
        const sayAt = valuesDone + 260 + (qEnd - qStart) * 260 + 380;
        targets['say-values'] = {
          ...cellTopCenter(cellPos(Math.floor((qStart + qEnd) / 2), 0, FRONT_Y), 12),
          text: say,
          ...POP_PRESET,
          delay: sayAt,
        };
      } else {
        const sayProps = { ...cellTopCenter(cellPos(qEnd), 12), text: say };
        targets['say-totals'] = isVisible('say-totals')
          ? { ...sayProps, ease: 'inOut', dur: 520 }
          : { ...sayProps, ...POP_PRESET, delay: totalsDone + 520 };
      }
    }

    if (recap) {
      runningTotals.forEach((_, idx) => {
        const id = `t${idx}`;
        if (!Array.isArray(targets[id])) {
          targets[id] = {
            ...targets[id],
            fx: [{ type: 'hop', at: totalsDone + 260 + idx * 110, amp: 9, dur: 300 }],
          };
        }
      });
    }

    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

const VALUES = [3, 1, 4, 1, 5, 9];

const PSEUDOCODE = `
build(a):
    total[0] ← a[0]
    for each i from 1 to the last:
        total[i] ← total[i − 1] + a[i]

sum(i, j):
    if i = 0: return total[j]
    return total[j] − total[i − 1]
`;

const makeFacts = (slow, fast, note) => ({
  rows: [
    { label: 'Adding them up', value: slow },
    { label: 'With the totals', value: fast, active: fast !== '–' },
  ],
  note,
});

export const prefixSumsLesson = {
  id: 'prefix-sums',
  title: 'Prefix Sums',
  createScene: (container) => createPrefixSumsScene(container, VALUES),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Check it')],
  steps: [
    {
      label: 'Adding up a stretch',
      kind: 'Problem',
      body: [
        'What do cells 1 to 4 add up to? Add them one at a time: 1 + 4 + 1 + 5 = 11.',
        'That is fine once. But asked about a hundred different stretches, you would add the same numbers again and again.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) for every question: the longer the stretch, the more to add.',
      },
      state: { query: [1, 4], slow: true, say: '1 + 4 + 1 + 5 = 11' },
      facts: makeFacts('1 + 4 + 1 + 5 = 11', '–'),
    },
    {
      label: 'Keep a running total',
      kind: 'Build',
      body: [
        'Do the adding once, up front. Walk along the row keeping a <strong>running total</strong>, and write it down behind each value.',
        'Each total is the one before it plus the value in front of it: 3, then 3 + 1 = 4, then 4 + 4 = 8, and so on.',
      ],
      note: {
        title: 'Read it as',
        text: '“Everything from the start up to here.”',
      },
      state: { totals: 6 },
      facts: makeFacts('–', '–', 'Six additions, done once.'),
      lines: [1, 2, 3, 4],
    },
    {
      label: 'One subtraction',
      kind: 'Query',
      body: [
        'Now ask again: cells 1 to 4. Everything up to cell 4 is 14. Everything <em>before</em> cell 1 is 3.',
        'Take one from the other and what is left is exactly the stretch: 14 − 3 = 11.',
      ],
      note: {
        title: 'Notice',
        text: 'The values themselves were not touched. Two totals did it.',
      },
      state: { totals: 6, query: [1, 4], say: '14 − 3 = 11' },
      facts: makeFacts('1 + 4 + 1 + 5 = 11', '14 − 3 = 11'),
      lines: [6, 8],
    },
    {
      label: 'Any stretch',
      kind: 'Query',
      body: [
        'Cells 3 to 5: the total up to cell 5 is 23, and before cell 3 it is 8.',
        '23 − 8 = 15, however long the stretch is.',
      ],
      note: { title: 'Cost', icon: 'bolt', text: 'O(1) for every question.' },
      state: { totals: 6, query: [3, 5], say: '23 − 8 = 15' },
      facts: makeFacts('1 + 5 + 9 = 15', '23 − 8 = 15'),
      lines: [6, 8],
    },
    {
      label: 'From the start',
      kind: 'Query',
      body: [
        'Cells 0 to 3 start at the very beginning, so there is nothing before them to take away.',
        'The answer is just the total up to cell 3: 9.',
      ],
      note: {
        title: 'Watch out',
        icon: 'alert',
        text: 'Without this case you would look for a total before the first one.',
      },
      state: { totals: 6, query: [0, 3], say: 'total[3] = 9' },
      facts: makeFacts('3 + 1 + 4 + 1 = 9', '9'),
      lines: [6, 7],
    },
    {
      label: 'What you trade',
      kind: 'Recap',
      body: [
        'One pass to build the totals, then every question is a single subtraction.',
        'It costs a second row of memory. And if a value changes, every total after it is wrong and has to be rebuilt.',
      ],
      note: {
        title: 'Rule of thumb',
        text: 'Many questions about data that stays put: prefix sums. Data that keeps changing: something else.',
      },
      state: { totals: 6, recap: true },
      facts: makeFacts('–', '–', 'Build: O(n), once. Ask: O(1), every time.'),
    },
  ],
};
