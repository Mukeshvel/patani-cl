import { SCENE_DEFS, defaultIso } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  BLOCK_INSET,
  BLOCK_PIVOT,
  BLOCK_SIZE,
  CELL_STEP,
  POP_PRESET,
  DROP_PRESET,
  setTagText,
  slabMarkup,
  tagMarkup,
  valueBlockMarkup,
} from '../../engine/shapes.js';
import { createCodeCard, createStepCard } from '../../ui/cards.js';

const FLOOR_Z = -30;
const CAPACITY = 7;
const STRIP = { w: 522.5, d: 137.5, r: 14 };
const PAD_X = (STRIP.w - CAPACITY * CELL_STEP) / 2;
const PAD_Y = (STRIP.d - CELL_STEP) / 2;
const LIFT_Z = 26;
const READ_LIFT = 12;

const STAGE_VIEW = [0, 0, 640, 410];
const STAGE_ORIGIN = [140, 86];
const SHIFT_ANIM = { ease: 'inOut', dur: 380, gap: 300, land: 0.05 };

const cellX = (i) => PAD_X + i * CELL_STEP;
const blockAt = (i) => ({ x: cellX(i) + BLOCK_INSET, y: PAD_Y + BLOCK_INSET, z: 0, g: 0, depth: 20 + i });
const topCenter = (pos, dz = 0) => ({ x: pos.x + BLOCK_SIZE.w / 2, y: pos.y + BLOCK_SIZE.d / 2, z: BLOCK_SIZE.h + dz });

const GLASS_DEFS = `
  ${SCENE_DEFS}
  <linearGradient id="glass-strip-top" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
    <stop offset="55%" stop-color="#e8f2ff" stop-opacity="0.92"/>
    <stop offset="100%" stop-color="#d4e6ff" stop-opacity="0.92"/>
  </linearGradient>
  <linearGradient id="glass-strip-left" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#6b9bf7"/>
    <stop offset="100%" stop-color="#4e7ce6"/>
  </linearGradient>
  <linearGradient id="glass-strip-right" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#8ab4ff"/>
    <stop offset="100%" stop-color="#7c8cf8"/>
  </linearGradient>
  <linearGradient id="glass-block-top" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.98"/>
    <stop offset="100%" stop-color="#e2eeff" stop-opacity="0.92"/>
  </linearGradient>
  <linearGradient id="glass-block-left" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#e8f2ff" stop-opacity="0.95"/>
    <stop offset="100%" stop-color="#bdd8ff" stop-opacity="0.92"/>
  </linearGradient>
  <linearGradient id="glass-block-right" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#9dc3ff" stop-opacity="0.92"/>
    <stop offset="100%" stop-color="#74a4f8" stop-opacity="0.94"/>
  </linearGradient>
  <linearGradient id="glass-block-active-top" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#eff6ff"/>
    <stop offset="100%" stop-color="#93c5fd"/>
  </linearGradient>
  <linearGradient id="glass-block-active-left" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#dbeafe"/>
    <stop offset="100%" stop-color="#93c5fd"/>
  </linearGradient>
  <linearGradient id="glass-block-active-right" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#60a5fa"/>
    <stop offset="100%" stop-color="#3b82f6"/>
  </linearGradient>
  <pattern id="glass-sheen" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
    <rect width="3.2" height="9" fill="#ffffff" fill-opacity="0.28"/>
  </pattern>`;

function createArraysScene(container, valuesByKey) {
  const stage = createStage(container, {
    view: STAGE_VIEW,
    origin: STAGE_ORIGIN,
    floor: FLOOR_Z,
    defs: GLASS_DEFS,
    sceneClass: 'scene--glass',
    label: `Isometric diagram of an array: a strip of ${CAPACITY} numbered cells holding values`,
  });

  const keys = Object.keys(valuesByKey);
  const topCells = Array.from(
    { length: CAPACITY },
    (_, i) => `<path class="cell" d="${defaultIso.plate({ x: cellX(i) + 3, y: PAD_Y + 3, z: 30, w: 62.75, d: 62.75, r: 6 }).d}"/>`
  ).join('');

  const indexLabels = Array.from({ length: CAPACITY }, (_, i) => {
    const pt = defaultIso.project(cellX(i) + CELL_STEP / 2, STRIP.d, 15);
    return `<text class="t-face t-index" transform="${defaultIso.onFace.left(pt)}">${i}</text>`;
  }).join('');

  stage.add('strip', {
    depth: 0,
    pivot: defaultIso.project(STRIP.w / 2, STRIP.d / 2, 0),
    markup: slabMarkup({ ...STRIP, h: 30, top: topCells, face: indexLabels }),
    update: ({ read }, el) => {
      el.querySelectorAll('.t-index').forEach((node, i) => {
        node.classList.toggle('is-read', i === read);
      });
    },
  });

  for (const k of keys) {
    stage.add(k, {
      className: 'block',
      depth: 20,
      pivot: BLOCK_PIVOT,
      markup: valueBlockMarkup(valuesByKey[k]),
    });
  }

  stage.add('reader', {
    className: 'runner',
    depth: 700,
    markup: '<circle r="6.500"/>',
  });
  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -46, dy: -52, w: 92 }),
    setText: setTagText,
  });
  stage.add('full', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: ['full'], dx: 10, dy: -50, w: 42 }),
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const currentCell = (id) => Math.round((stage.get(id).props.x - PAD_X - BLOCK_INSET) / CELL_STEP);

  function buildTransition({ cells, read = null, say = '', full = false }, isIntro) {
    const targets = {
      strip: {
        x: 0,
        y: 0,
        z: FLOOR_Z,
        g: FLOOR_Z,
        enter: { z: 150 },
        ease: 'drop',
        dur: 600,
        land: 0.04,
        data: { read },
      },
    };

    const spots = [];
    let endAt = 0;
    const trackEnd = (t) => ((endAt = Math.max(endAt, t)), t);

    const leaving = keys.filter((k) => isVisible(k) && !cells.includes(k));
    const entering = cells.filter((k) => !isVisible(k));
    const shifted = cells.filter((k) => isVisible(k) && currentCell(k) !== cells.indexOf(k));
    const deltas = shifted.map((k) => cells.indexOf(k) - currentCell(k));
    const dir = deltas[0] ?? 0;

    const isSingleStepEdit =
      !isIntro &&
      leaving.length <= 1 &&
      entering.length <= 1 &&
      deltas.every((d) => d === dir && Math.abs(d) === 1);

    if (isSingleStepEdit) {
      for (const k of leaving) {
        const actor = stage.get(k);
        targets[k] = { z: actor.props.z + 74, o: 0, ease: 'in', dur: 520, cls: actor.cls };
      }

      const shiftDelay = leaving.length ? 440 : entering.length && shifted.length ? 420 : 0;
      [...shifted]
        .sort((a, b) => (dir > 0 ? currentCell(b) - currentCell(a) : currentCell(a) - currentCell(b)))
        .forEach((k, idx) => {
          const delay = shiftDelay + idx * SHIFT_ANIM.gap;
          targets[k] = {
            ...blockAt(cells.indexOf(k)),
            ease: SHIFT_ANIM.ease,
            dur: SHIFT_ANIM.dur,
            delay,
            land: SHIFT_ANIM.land,
          };
          trackEnd(delay + SHIFT_ANIM.dur);
        });

      for (const k of entering) {
        const dest = blockAt(cells.indexOf(k));
        const dropDelay = Math.max(140, endAt - 560 + 140);
        targets[k] = [
          {
            ...dest,
            z: BLOCK_SIZE.h + LIFT_Z,
            cls: 'is-lifted',
            enter: { z: 110 },
            ease: 'out',
            dur: 560,
          },
          { ...dest, cls: '', ease: 'drop', dur: 300, delay: dropDelay, land: 0.13 },
        ];
        spots.push({
          x: dest.x,
          y: dest.y,
          z: 0,
          w: BLOCK_SIZE.w,
          d: BLOCK_SIZE.d,
          depth: 1.5,
          at: trackEnd(560 + dropDelay + 300) - 30,
        });
      }

      for (const k of cells) {
        targets[k] ??= { ...blockAt(cells.indexOf(k)), dur: 380 };
      }
    } else {
      const baseDelay = isIntro ? 640 : 200;
      for (const k of leaving) {
        const actor = stage.get(k);
        targets[k] = { z: actor.props.z + 26, o: 0, s: 0.5, ease: 'in', dur: 260, cls: actor.cls };
      }
      cells.forEach((k, idx) => {
        const dest = blockAt(idx);
        const dropIn = { ...dest, enter: { z: 140 }, ...DROP_PRESET, delay: baseDelay + idx * 90 };
        if (isVisible(k)) {
          targets[k] =
            currentCell(k) === idx
              ? { ...dest, dur: 380 }
              : [{ o: 0, s: 0.5, ease: 'in', dur: 200 }, { ...dropIn, delay: idx * 90 }];
        } else {
          targets[k] = dropIn;
        }
        if (!(isVisible(k) && currentCell(k) === idx)) {
          trackEnd(baseDelay + idx * 90 + DROP_PRESET.dur);
        }
      });
    }

    const readerActor = stage.get('reader');
    const sayActor = stage.get('say');

    if (read !== null) {
      const targetKey = cells[read];
      const targetPos = blockAt(read);
      const alreadyAtTarget =
        isVisible('reader') && Math.abs(readerActor.props.x - topCenter(targetPos).x) < 1;
      const startAt = endAt + 120;
      const arriveAt = alreadyAtTarget ? 0 : startAt + 300 + 200 + 520;

      readerActor.rides = sayActor.rides = targetKey;
      targets.reader = alreadyAtTarget
        ? topCenter(targetPos, READ_LIFT)
        : [
            { ...topCenter(blockAt(0)), ...POP_PRESET, dur: 300, delay: startAt },
            { ...topCenter(targetPos, READ_LIFT), ease: 'inOut', dur: 520, arc: 46, delay: 200 },
          ];

      const existingFrames = [].concat(targets[targetKey]);
      const existingEnd = existingFrames.reduce((sum, f) => sum + (f.delay ?? 0) + (f.dur ?? 0), 0);
      const liftFrame = {
        ...targetPos,
        z: READ_LIFT,
        cls: 'is-lifted is-active',
        ease: 'back',
        dur: 420,
        delay: Math.max(0, arriveAt - 260 - existingEnd),
        bob: 3,
      };

      targets[targetKey] =
        !isVisible(targetKey) || shifted.includes(targetKey)
          ? [...existingFrames, liftFrame]
          : { ...liftFrame, delay: Math.max(0, arriveAt - 260) };

      spots.push({
        x: targetPos.x,
        y: targetPos.y,
        z: 0,
        w: BLOCK_SIZE.w,
        d: BLOCK_SIZE.d,
        depth: 1.5,
        at: arriveAt - 40,
      });

      if (say) {
        targets.say = { ...topCenter(targetPos, READ_LIFT), text: say, ...POP_PRESET, delay: arriveAt + 60 };
      }
      trackEnd(arriveAt);
    } else {
      readerActor.rides = sayActor.rides = null;
    }

    if (full) {
      const waveAt = endAt + 160;
      cells.forEach((k, idx) => {
        const fx = [{ type: 'hop', at: waveAt + idx * 70, amp: 9, dur: 300 }];
        if (Array.isArray(targets[k])) targets[k][0] = { ...targets[k][0], fx };
        else targets[k] = { ...targets[k], fx };
      });
      targets.full = {
        ...topCenter(blockAt(cells.length - 1)),
        ...POP_PRESET,
        delay: waveAt + cells.length * 70 + 120,
      };
    }

    return { targets, spots };
  }

  return {
    show(state, { animate = true, intro = false } = {}) {
      const { targets, spots } = buildTransition(state, intro);
      stage.set(targets, { animate });
      if (animate) spots.forEach(stage.spot);
    },
    destroy: stage.destroy,
  };
}

const COST_OPERATIONS = [
  { id: 'read', label: 'Read a[i]', cost: 'O(1)' },
  { id: 'insert', label: 'Insert in the middle', cost: 'O(n)' },
  { id: 'remove', label: 'Remove from the middle', cost: 'O(n)' },
  { id: 'append', label: 'Add at the end', cost: 'O(1)' },
];

function createCostCard(ctrl) {
  const el = document.createElement('section');
  el.className = 'card cost-card';
  el.innerHTML = `
    <h2 class="card__title">What it costs</h2>
    <dl>
      ${COST_OPERATIONS.map((op) => `<div data-op="${op.id}"><dt>${op.label}</dt><dd><span class="chip">${op.cost}</span></dd></div>`).join('')}
    </dl>
    <p class="cost-card__note"></p>`;

  const rows = [...el.querySelectorAll('[data-op]')];
  const noteEl = el.querySelector('.cost-card__note');

  function update(idx) {
    const { op = null, moved = 0 } = ctrl.lesson.steps[idx].cost ?? {};
    for (const row of rows) row.classList.toggle('is-active', row.dataset.op === op);
    noteEl.textContent =
      op === null
        ? 'Step on to see what each one takes.'
        : moved === 0
          ? 'This time, nothing else had to move.'
          : `This time, ${moved} other values had to move.`;
  }

  return { el, update };
}

const ARRAY_VALUES = {
  v7: '7',
  v12: '12',
  v19: '19',
  v25: '25',
  v31: '31',
  v15: '15',
  v40: '40',
  v52: '52',
};

const PSEUDOCODE = `
read(i):
    return a[i]

insert(i, x):
    for each item from the last down to i:
        move it one cell right
    a[i] ← x

remove(i):
    for each item after i, from left to right:
        move it one cell left

append(x):
    put x in the first free cell
`;

export const arraysLesson = {
  id: 'arrays',
  title: 'Arrays',
  createScene: (container) => createArraysScene(container, ARRAY_VALUES),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createCostCard],
  steps: [
    {
      label: 'Cells in a row',
      kind: 'Concept',
      body: [
        'An array is one block of memory cut into equal cells, numbered from 0. The values sit side by side, in order, with no gaps.',
        'This one has room for seven values and is holding five. Call it <strong>a</strong>.',
      ],
      note: {
        title: 'Picture it',
        text: 'A row of numbered lockers, all the same size.',
      },
      state: { cells: ['v7', 'v12', 'v19', 'v25', 'v31'] },
    },
    {
      label: 'Jump straight there',
      kind: 'Read',
      body: [
        'Because every cell is the same size, the computer can work out where cell 3 is: the start of the array, plus three cells along.',
        'So it goes straight there. It does not visit cells 0, 1 and 2 on the way, however long the array is.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1). A linked list would have to hop there node by node.',
      },
      state: {
        cells: ['v7', 'v12', 'v19', 'v25', 'v31'],
        read: 3,
        say: 'a[3] → 25',
      },
      cost: { op: 'read', moved: 0 },
      lines: [1, 2],
    },
    {
      label: 'Insert in the middle',
      kind: 'Insert',
      body: [
        'To put 15 at index 2, cell 2 has to be empty first. So 31, 25 and 19 each move one cell to the right, starting from the end.',
        'Only then can 15 go in.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n): the nearer the front you insert, the more there is to move.',
      },
      state: { cells: ['v7', 'v12', 'v15', 'v19', 'v25', 'v31'] },
      cost: { op: 'insert', moved: 3 },
      lines: [4, 5, 6, 7],
    },
    {
      label: 'Remove from the middle',
      kind: 'Remove',
      body: [
        'Taking 12 out leaves a hole at index 1, and an array may not have holes.',
        'So everything after it moves one cell to the left to close the gap.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) again: four values moved to remove one.',
      },
      state: { cells: ['v7', 'v15', 'v19', 'v25', 'v31'] },
      cost: { op: 'remove', moved: 4 },
      lines: [9, 10, 11],
    },
    {
      label: 'Add at the end',
      kind: 'Append',
      body: [
        'Adding at the end is the cheap case. 40 goes into the first free cell, and nothing else has to move.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1), as long as there is a free cell.',
      },
      state: { cells: ['v7', 'v15', 'v19', 'v25', 'v31', 'v40'] },
      cost: { op: 'append', moved: 0 },
      lines: [13, 14],
    },
    {
      label: 'When it is full',
      kind: 'Limit',
      body: [
        'Add 52 and every cell is used. An array cannot grow where it stands: the memory just past it belongs to something else.',
        'To hold more you need a bigger array, and to copy everything across. A dynamic array does that for you.',
      ],
      note: {
        title: 'Rule of thumb',
        text: 'Lots of “give me item i”: array. Lots of inserting in the middle: linked list.',
      },
      state: {
        cells: ['v7', 'v15', 'v19', 'v25', 'v31', 'v40', 'v52'],
        full: true,
      },
      cost: { op: 'append', moved: 0 },
      lines: [13, 14],
    },
  ],
};
