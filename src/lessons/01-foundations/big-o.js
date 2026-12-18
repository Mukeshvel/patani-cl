import { SCENE_DEFS, defaultIso } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  centerPivot,
  hatchFill,
  setTagText,
  slabShellMarkup,
  tagMarkup,
  updateSlabShell,
} from '../../engine/shapes.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const STEP = 27.5;
const CUBE = { w: 21, d: 21, h: 16 };
const PAD = 13.75;
const PLAT_H = 22;
const FLOOR_Z = -22;
const PLAT_W_MIN = 55;
const MAX_N = 8;

const POP = { from: { s: 0.3 }, ease: 'back', dur: 400 };
const GLIDE = { ease: 'inOut', dur: 900 };
const DROP = { ease: 'drop', dur: 420, land: 0.14 };

const LANES = [
  { id: 'quad', name: 'O(n²)', cells: (n) => [n, n], y: 0, top: 54, back: true, steady: true },
  { id: 'lin', name: 'O(n)', cells: (n) => [n, 1], y: STEP, top: 36, steady: true },
  { id: 'log', name: 'O(log n)', cells: (n) => [Math.log2(n), 1], y: 110, top: 18, least: 1.6 },
  { id: 'one', name: 'O(1)', cells: () => [1, 1], y: 192.5, top: 0 },
];

const CUBE_MARKUP = (() => {
  const p = defaultIso.prism({ x: 0, y: 0, z: 0, ...CUBE });
  return `
    <path class="block__face" d="${p.left.d}"/>
    <path class="block__side" d="${p.right.d}"/>
    <path class="block__hatch" d="${p.right.d}" fill="url(#sc-hatch-dense)"/>
    <path class="block__top" d="${p.top.d}"/>
    <path class="s-ink s-hair" d="${p.top.d}"/>
    <path class="s-ink s-hair" d="${p.base}"/>
    <path class="s-ink s-hair" d="${p.edges.left}"/>
    <path class="s-ink s-hair" d="${p.edges.front}"/>
    <path class="s-ink s-hair" d="${p.edges.right}"/>`;
})();

function createBigOScene(container) {
  const stage = createStage(container, {
    view: [0, 0, 760, 456],
    origin: [334, 240],
    floor: FLOOR_Z,
    defs: SCENE_DEFS,
    label: 'Isometric diagram of how work grows: four platforms of blocks for constant, logarithmic, linear and quadratic time',
  });

  const cubePivot = centerPivot(CUBE);
  const cubePlace = ({ y, back, top }, col, row) => ({
    x: col * STEP + (STEP - CUBE.w) / 2,
    y: (back ? -13.75 - (row + 1) * STEP : y + PAD) + (STEP - CUBE.d) / 2,
    z: top,
    g: top,
  });

  const colOffset = (lane, col, n) => {
    const curCols = Math.round(lane.cells(n)[0]);
    const maxCols = Math.ceil(lane.cells(MAX_N)[0]);
    const shifted = lane.steady ? col - maxCols / 2 : col - curCols / 2;
    const active = lane.steady ? Math.abs(shifted + 0.5) < curCols / 2 : col < curCols;
    return active ? shifted : null;
  };

  const cubes = [];

  LANES.forEach((lane, laneIdx) => {
    const { id, name, back, top, least = 0.3 } = lane;

    stage.add(id, {
      className: 'plat',
      depth: 10 + laneIdx * 100,
      props: { w: 1, d: 1 },
      markup: slabShellMarkup({ label: name, text: 't-tray' }),
      shape: ({ w, d }, el) => {
        const platD = d * STEP + PAD * 2;
        const platW = Math.max(w, least) * STEP + PAD * 2;
        updateSlabShell(el, { x: -platW / 2, y: back ? -platD : 0, w: platW, d: platD, h: PLAT_H + top, r: 9 });
        (el.nameplate ??= el.querySelector('[data-part="label"]')).setAttribute(
          'transform',
          defaultIso.onFace.left(defaultIso.project(0, back ? 0 : platD, top + PLAT_H / 2))
        );
      },
    });

    const [maxCols, maxRows] = lane.cells(MAX_N);
    for (let row = Math.ceil(maxRows) - 1; row >= 0; row--) {
      for (let col = 0; col < Math.ceil(maxCols); col++) {
        const entry = { id: `${id}-${col}-${row}`, lane, i: col, j: row };
        cubes.push(entry);
        stage.add(entry.id, {
          className: 'block',
          depth: 11 + laneIdx * 100 + (back ? maxRows - row : 0) * 0.1 + col * 0.01,
          pivot: cubePivot,
          markup: CUBE_MARKUP,
        });
      }
    }

    stage.add(`count-${id}`, {
      className: 'tag',
      depth: 910 + laneIdx,
      props: { n: 0 },
      markup: tagMarkup({ lines: [''], dx: 20, dy: -13.5, w: 74 }),
      shape: ({ n }, el) => {
        const rounded = Math.max(1, Math.round(n));
        if (el.shownSteps !== rounded) {
          setTagText(rounded === 1 ? `${rounded} step` : `${rounded} steps`, el);
          el.shownSteps = rounded;
        }
      },
    });
  });

  stage.add('input', {
    className: 'tag tag--coral',
    depth: 940,
    markup: tagMarkup({ lines: [''], dx: -92, dy: -48, w: 74 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;

  function buildTargets({ n, focus = null }, isIntro) {
    const targets = {};
    const baseDelay = isIntro ? 200 : 0;
    const laneClass = (id) => (focus === null ? '' : focus === id ? 'is-active' : 'is-out');

    LANES.forEach(({ id, cells, y, back, top, least = 0 }, laneIdx) => {
      const [w, d] = cells(n);
      const entering = !isVisible(id);
      const delay = entering ? baseDelay + laneIdx * 150 : 0;
      const platProps = {
        x: 0,
        y,
        z: FLOOR_Z,
        g: FLOOR_Z,
        w,
        d,
        cls: focus !== null && focus !== id ? 'is-out' : '',
      };

      targets[id] = entering
        ? { ...platProps, enter: { z: 130 }, ease: 'drop', dur: 520, delay }
        : { ...platProps, ...GLIDE };

      const readyAt = entering ? delay + 520 : 0;
      const tagProps = {
        x: (Math.max(w, least) * STEP) / 2 + PAD,
        y: back ? -(d * STEP + PAD * 2) / 2 : y + PLAT_W_MIN / 2,
        z: top - PLAT_H / 2,
        n: w * d,
        cls: focus === id ? 'tag--coral' : focus === null ? '' : 'tag--quiet',
      };

      targets[`count-${id}`] = entering ? { ...tagProps, ...POP, delay: readyAt + 240 } : { ...tagProps, ...GLIDE };
    });

    for (const { id, lane, i, j } of cubes) {
      const actor = stage.get(id);
      const shiftedCol = colOffset(lane, i, n);
      if (shiftedCol === null || j >= Math.round(lane.cells(n)[1])) {
        if (isVisible(id)) {
          targets[id] = {
            z: actor.props.z + 40,
            o: 0,
            ease: 'in',
            dur: 260,
            delay: (Math.abs(i - 3.5) + j) * 12,
            cls: actor.cls,
          };
        }
        continue;
      }

      const dest = { ...cubePlace(lane, shiftedCol, j), cls: laneClass(lane.id) };
      if (isVisible(id)) {
        targets[id] = { ...dest, ease: 'inOut', dur: 520 };
        continue;
      }

      const wave = (Math.abs(shiftedCol + 0.5) + j) * 46;
      const delay = isVisible(lane.id) ? 420 + wave : baseDelay + LANES.indexOf(lane) * 150 + 560 + wave;
      targets[id] = { ...dest, enter: { z: 96 }, ...DROP, delay };
    }

    const inputProps = {
      x: -(n * STEP) / 2 - PAD,
      y: -(n * STEP + PAD * 2),
      z: LANES[0].top,
      text: `n = ${n}`,
    };
    targets.input = isVisible('input') ? { ...inputProps, ...GLIDE } : { ...inputProps, ...POP, delay: baseDelay + 700 };

    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

const PSEUDOCODE = `
first(a):
    return a[0]

search(a, x):
    repeat: look at the middle, keep one half

total(a):
    for each item in a:
        add it on

any_pair(a):
    for each item in a:
        for each other item in a:
            compare the two
`;

const makeFacts = (n, focus = null) => ({
  rows: [
    { label: 'O(1)', detail: 'constant', value: 1, active: focus === 'one' },
    { label: 'O(log n)', detail: 'logarithmic', value: Math.round(Math.log2(n)), active: focus === 'log' },
    { label: 'O(n)', detail: 'linear', value: n, active: focus === 'lin' },
    { label: 'O(n²)', detail: 'quadratic', value: n * n, active: focus === 'quad' },
  ],
  note: `Steps for n = ${n} items.`,
});

export const bigOLesson = {
  id: 'big-o',
  title: 'Big-O Notation',
  createScene: (container) => createBigOScene(container),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Steps taken')],
  steps: [
    {
      label: 'Count steps, not seconds',
      kind: 'Concept',
      body: [
        'How fast is an algorithm? Seconds depend on the machine. So instead we count <strong>steps</strong>, and ask how that count depends on the size of the input, <em>n</em>.',
        'Here are four kinds of algorithm working on 2 items. Each block is one step of work. They look much the same.',
      ],
      note: {
        title: 'Notice',
        text: 'On small inputs almost anything is fast. The differences show when n grows.',
      },
      state: { n: 2 },
      facts: makeFacts(2),
    },
    {
      label: 'Double the input',
      kind: 'Grow',
      body: [
        'Give them 4 items instead of 2. One platform has not changed. One gained a single block. One doubled. One is four times the size.',
        'That reaction to growth is what Big-O describes.',
      ],
      state: { n: 4 },
      facts: makeFacts(4),
    },
    {
      label: 'Double it again',
      kind: 'Grow',
      body: [
        '8 items. The same thing happens again, each growing in its own way: not at all, by one, by double, by four times.',
        'Big-O names the <strong>shape of the growth</strong>, and ignores the details. 2n steps and n + 5 steps are both just O(n).',
      ],
      note: {
        title: 'Read it as',
        text: '“O(n)” is “the work grows in step with n.”',
      },
      state: { n: 8 },
      facts: makeFacts(8),
    },
    {
      label: 'O(1): constant',
      kind: 'Constant',
      body: [
        'The work does not depend on n at all. Reading an array cell by its index, pushing onto a stack: one step, for 8 items or 8 million.',
        'This is as good as it gets.',
      ],
      state: { n: 8, focus: 'one' },
      facts: makeFacts(8, 'one'),
      lines: [1, 2],
    },
    {
      label: 'O(log n): logarithmic',
      kind: 'Logarithmic',
      body: [
        'Each step throws away half of what is left, as binary search does. Doubling the input adds just <strong>one</strong> more step.',
        'A million items take about 20 steps. A billion take about 30.',
      ],
      state: { n: 8, focus: 'log' },
      facts: makeFacts(8, 'log'),
      lines: [4, 5],
    },
    {
      label: 'O(n): linear',
      kind: 'Linear',
      body: [
        'Every item is looked at once: adding up a list, or searching one that is not sorted. Twice the input, twice the work.',
        'Often this is the best possible, because you cannot skip items you have never seen.',
      ],
      state: { n: 8, focus: 'lin' },
      facts: makeFacts(8, 'lin'),
      lines: [7, 8, 9],
    },
    {
      label: 'O(n²): quadratic',
      kind: 'Quadratic',
      body: [
        'Every item is compared with every other: a loop inside a loop. Twice the input, <strong>four times</strong> the work.',
        'Fine for 8 items. For a million it is a trillion steps, and it is usually the first thing worth fixing.',
      ],
      note: {
        title: 'Rule of thumb',
        icon: 'bolt',
        text: 'Much of this course is turning an O(n²) idea into O(n) or O(n log n).',
      },
      state: { n: 8, focus: 'quad' },
      facts: makeFacts(8, 'quad'),
      lines: [11, 12, 13, 14],
    },
  ],
};
