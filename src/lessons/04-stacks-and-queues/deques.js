import { SCENE_DEFS, defaultIso, pointsToPath } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  blockMarkup,
  centerPivot,
  setTagText,
  slabMarkup,
  tagMarkup,
} from '../../engine/shapes.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';
import { queueBandMarkup } from './_scene.js';

const LANE = { w: 412.5, d: 137.5, r: 14 };
const FLOOR_Z = -30;
const BLOCK_DIMS = { w: 60, d: 60, h: 40 };
const SLOT_STEP = 76;
const BACK_X = (LANE.w - 304 - BLOCK_DIMS.w) / 2;
const LANE_Y = (LANE.d - BLOCK_DIMS.d) / 2;
const TRAY = { side: 82.5, h: 22, r: 8 };
const TRAY_POS = {
  back: { x: -137.5, y: 27.5 },
  front: { x: LANE.w + 55, y: 27.5 },
};
const TRAY_TOP_Z = FLOOR_Z + TRAY.h;
const TRAY_INSET = (TRAY.side - BLOCK_DIMS.w) / 2;

const VIEW_BOX = [0, 0, 750, 440];
const ORIGIN = [262, 96];

const ARC_ANIM = { dur: 860, arc: 54, ease: 'inOut', land: 0.11 };
const DROP_ANIM = { ease: 'drop', dur: 520, land: 0.12 };
const POP_ANIM = { from: { s: 0.3 }, ease: 'back', dur: 400 };
const PUSH_TIMING = { appear: 320, wait: 140 };

function doubleFeedArrowMarkup({ from, to, y, z }) {
  const axis = [defaultIso.cx, defaultIso.sy];
  const perp = [-defaultIso.sy, defaultIso.cx];

  const makeTip = (x, dir) => {
    const tip = defaultIso.project(x, y, z);
    const neck = [tip[0] - dir * axis[0] * 17, tip[1] - dir * axis[1] * 17];
    return {
      neck,
      d: pointsToPath([
        tip,
        [neck[0] + perp[0] * 10, neck[1] + perp[1] * 10],
        [neck[0] - perp[0] * 10, neck[1] - perp[1] * 10],
      ]),
    };
  };

  const backTip = makeTip(from, -1);
  const frontTip = makeTip(to, 1);

  return `
    <g class="feed">
      <path class="s-arrow" d="${pointsToPath([backTip.neck, frontTip.neck], false)}"/>
      <path class="f-ink s-ink" d="${backTip.d}"/>
      <path class="f-ink s-ink" d="${frontTip.d}"/>
    </g>`;
}

function createDequeScene(container, labelsById) {
  const stage = createStage(container, {
    view: VIEW_BOX,
    origin: ORIGIN,
    floor: FLOOR_Z,
    defs: SCENE_DEFS,
    label:
      'Isometric diagram of a deque: a line of blocks with a tray at each end, where blocks can join or leave',
  });

  const ids = Object.keys(labelsById);
  const blockPivot = centerPivot(BLOCK_DIMS);
  const trayMarkup = (label) =>
    slabMarkup({
      w: TRAY.side,
      d: TRAY.side,
      h: TRAY.h,
      r: TRAY.r,
      label,
      text: 't-tray',
    });
  const feedCoords = { y: LANE.d / 2, z: -19 };

  stage.add('lane', {
    depth: 0,
    pivot: centerPivot(LANE),
    markup: slabMarkup({
      ...LANE,
      h: 30,
      label: 'DEQUE',
      top: queueBandMarkup(30, LANE),
    }),
  });
  stage.add('tray-back', {
    depth: 1,
    pivot: centerPivot({ w: TRAY.side, d: TRAY.side }),
    markup: trayMarkup('BACK'),
  });
  stage.add('tray-front', {
    depth: 1,
    pivot: centerPivot({ w: TRAY.side, d: TRAY.side }),
    markup: trayMarkup('FRONT'),
  });
  stage.add('feed-back', {
    depth: 2,
    markup: doubleFeedArrowMarkup({
      from: TRAY_POS.back.x + TRAY.side + 3,
      to: -3,
      ...feedCoords,
    }),
  });
  stage.add('feed-front', {
    depth: 2,
    markup: doubleFeedArrowMarkup({
      from: LANE.w + 3,
      to: TRAY_POS.front.x - 3,
      ...feedCoords,
    }),
  });

  for (const id of ids) {
    stage.add(id, {
      className: 'block',
      depth: 20,
      pivot: blockPivot,
      markup: blockMarkup({
        ...BLOCK_DIMS,
        label: labelsById[id],
        text: 't-value t-value--m',
      }),
    });
  }

  stage.add('mark-front', {
    depth: 88,
    className: 'tag tag--coral',
    markup: tagMarkup({ lines: ['front'], dx: 12, dy: -50, w: 50 }),
  });
  stage.add('mark-back', {
    depth: 87,
    className: 'tag tag--coral',
    markup: tagMarkup({ lines: ['back'], dx: -58, dy: -50, w: 46 }),
  });
  stage.add('say-back', {
    depth: 90,
    className: 'tag',
    markup: tagMarkup({ lines: [''], dx: -64, dy: 16, w: 128 }),
    setText: setTagText,
  });
  stage.add('say-front', {
    depth: 90,
    className: 'tag',
    markup: tagMarkup({ lines: [''], dx: -90, dy: 16, w: 128 }),
    setText: setTagText,
  });
  stage.add('say-over', {
    depth: 91,
    className: 'tag tag--coral',
    markup: tagMarkup({ lines: [''], dx: -60, dy: -134, w: 120, lead: false }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const slotPos = (slot) => ({
    x: BACK_X + slot * SLOT_STEP,
    y: LANE_Y,
    z: 0,
    g: 0,
    depth: 20 + slot,
  });
  const traySlot = (end) => ({
    x: TRAY_POS[end].x + TRAY_INSET,
    y: TRAY_POS[end].y + TRAY_INSET,
    z: TRAY_TOP_Z,
    g: TRAY_TOP_Z,
    depth: end === 'back' ? 15 : 70,
  });
  const markerPos = (place) => ({
    x: place.x + BLOCK_DIMS.w / 2,
    y: place.y + BLOCK_DIMS.d / 2,
    z: place.z + BLOCK_DIMS.h,
  });

  let prevHome = new Map();
  let prevEnds = { back: null, front: null };

  function plan({ line, start = 0, back = null, front = null, say = {} }, intro) {
    const introDelay = (ms) => (intro ? ms : 0);
    const spots = [];
    const targets = {
      lane: {
        x: 0,
        y: 0,
        z: FLOOR_Z,
        g: FLOOR_Z,
        enter: { z: 150 },
        ease: 'drop',
        dur: 600,
        land: 0.04,
      },
      'tray-back': {
        x: TRAY_POS.back.x,
        y: TRAY_POS.back.y,
        z: FLOOR_Z,
        g: FLOOR_Z,
        enter: { z: 130 },
        ease: 'drop',
        dur: 540,
        delay: introDelay(180),
        land: 0.06,
      },
      'tray-front': {
        x: TRAY_POS.front.x,
        y: TRAY_POS.front.y,
        z: FLOOR_Z,
        g: FLOOR_Z,
        enter: { z: 130 },
        ease: 'drop',
        dur: 540,
        delay: introDelay(300),
        land: 0.06,
      },
      'feed-back': {
        x: 0,
        y: 0,
        z: 0,
        enter: { x: 14 },
        ease: 'out',
        dur: 380,
        delay: introDelay(760),
      },
      'feed-front': {
        x: 0,
        y: 0,
        z: 0,
        enter: { x: -14 },
        ease: 'out',
        dur: 380,
        delay: introDelay(860),
      },
    };

    const currentHome = (id) => (isVisible(id) ? prevHome.get(id) : undefined);
    const lastIdx = line.length - 1;
    const desired = new Map();

    line.forEach((id, i) =>
      desired.set(id, {
        home: `slot:${start + i}`,
        place: slotPos(start + i),
        end: i === lastIdx ? 'front' : i === 0 ? 'back' : null,
      })
    );
    if (back) desired.set(back, { home: 'back', place: traySlot('back'), end: 'back' });
    if (front) desired.set(front, { home: 'front', place: traySlot('front'), end: 'front' });

    const classified = ids.map((id) => {
      const to = desired.get(id);
      const from = currentHome(id);
      let kind = 'deal';

      if (!to) {
        kind = from === undefined ? 'none' : 'gone';
      } else if (from === to.home) {
        kind = 'stay';
      } else if (from === undefined) {
        const trayFree = to.end === 'back' ? !back : !front;
        kind = to.home.startsWith('slot') && to.end && trayFree && !intro ? 'push' : 'new';
      } else if (to.home.startsWith('slot') && from === to.end) {
        kind = 'in';
      } else if (
        (from.startsWith('slot') && to.home === 'back' && prevEnds.back === id) ||
        (from.startsWith('slot') && to.home === 'front' && prevEnds.front === id)
      ) {
        kind = 'out';
      }

      return { id, to, kind };
    });

    const isBulkDeal =
      classified.some(({ kind }) => kind === 'deal') ||
      classified.filter(({ kind }) => kind === 'push').length > 2;

    const departing = classified.filter(({ kind }) => kind === 'gone');
    departing.forEach(({ id }, idx) => {
      const item = stage.get(id);
      targets[id] = {
        o: 0,
        s: 0.5,
        z: item.props.z + 26,
        ease: 'in',
        dur: 300,
        delay: idx * 60,
        cls: item.cls,
      };
    });

    const baseDelay = introDelay(820) + (departing.length ? 340 : 0);
    const arriveTime = new Map();
    let dealIdx = 0;

    for (const { id, to, kind } of classified) {
      if (kind === 'none' || kind === 'gone') continue;
      const base = { ...to.place, cls: '' };

      if (kind === 'stay') {
        targets[id] = { ...base, dur: 300 };
        arriveTime.set(id, 0);
      } else if (kind === 'in' && !isBulkDeal) {
        targets[id] = { ...base, ...ARC_ANIM, delay: baseDelay };
        arriveTime.set(id, baseDelay + ARC_ANIM.dur);
      } else if (kind === 'push' && !isBulkDeal) {
        targets[id] = [
          { ...traySlot(to.end), ...POP_ANIM, dur: PUSH_TIMING.appear, delay: baseDelay },
          { ...base, ...ARC_ANIM, delay: PUSH_TIMING.wait },
        ];
        arriveTime.set(id, baseDelay + PUSH_TIMING.appear + PUSH_TIMING.wait + ARC_ANIM.dur);
      } else if (kind === 'out' && !isBulkDeal) {
        targets[id] = { ...base, ...ARC_ANIM, delay: baseDelay };
        arriveTime.set(id, baseDelay + ARC_ANIM.dur);
      } else {
        const delay = baseDelay + 60 + dealIdx++ * (intro ? 150 : 90);
        const dropTarget = { ...base, enter: { z: 150 }, ...DROP_ANIM, delay };
        targets[id] =
          kind === 'new' || kind === 'push'
            ? dropTarget
            : [
                { o: 0, s: 0.5, ease: 'in', dur: 220, cls: stage.get(id).cls },
                { ...dropTarget, delay: Math.max(0, delay - 220) },
              ];
        arriveTime.set(id, delay + DROP_ANIM.dur);
      }

      if (kind !== 'stay') {
        spots.push({
          x: to.place.x,
          y: to.place.y,
          z: to.place.z,
          w: BLOCK_DIMS.w,
          d: BLOCK_DIMS.d,
          depth: 1.5,
          at: arriveTime.get(id) - 40,
        });
      }
    }

    const lastArrival = Math.max(0, ...arriveTime.values());

    const placeMarker = (end, blockId) => {
      const markId = `mark-${end}`;
      const pos = markerPos(desired.get(blockId).place);
      const t = arriveTime.get(blockId) ?? 0;
      const pop = { ...pos, ...POP_ANIM, delay: Math.max(0, t - 60) };
      if (!isVisible(markId)) return pop;
      return !isBulkDeal && desired.has(prevEnds[end])
        ? { ...pos, ease: 'inOut', dur: 420, delay: Math.max(0, t - 420) }
        : [
            { o: 0, s: 0.3, ease: 'in', dur: 150 },
            { ...pop, delay: Math.max(0, pop.delay - 150) },
          ];
    };

    if (line.length) {
      targets['mark-front'] = placeMarker('front', line[lastIdx]);
      if (line.length > 1) {
        targets['mark-back'] = placeMarker('back', line[0]);
      }
    }

    const sayPos = (end) =>
      end === 'back'
        ? { x: TRAY_POS.back.x + TRAY.side / 2, y: TRAY_POS.back.y + TRAY.side, z: FLOOR_Z }
        : { x: TRAY_POS.front.x + TRAY.side, y: TRAY_POS.front.y + TRAY.side / 2, z: -20 };

    for (const end of ['back', 'front']) {
      if (!say[end]) continue;
      const sayId = `say-${end}`;
      const next = {
        ...sayPos(end),
        text: say[end],
        ...POP_ANIM,
        delay: Math.max(120, lastArrival - 120),
      };
      targets[sayId] = isVisible(sayId)
        ? [
            { o: 0, s: 0.3, ease: 'in', dur: 150 },
            { ...next, delay: Math.max(0, next.delay - 150) },
          ]
        : next;
    }

    if (say.over) {
      const next = {
        x: LANE.w / 2,
        y: LANE.d / 2,
        z: 0,
        text: say.over,
        ...POP_ANIM,
        delay: lastArrival + 60,
      };
      targets['say-over'] = isVisible('say-over')
        ? [
            { o: 0, s: 0.3, ease: 'in', dur: 150 },
            { ...next, delay: Math.max(0, next.delay - 150) },
          ]
        : next;
    }

    prevHome = new Map([...desired].map(([id, { home }]) => [id, home]));
    prevEnds = { back: line[0] ?? null, front: line[lastIdx] ?? null };

    return { targets, spots };
  }

  return {
    show(state, { animate = true, intro = false } = {}) {
      const { targets, spots } = plan(state, intro);
      stage.set(targets, { animate });
      if (animate) spots.forEach(stage.spot);
    },
    destroy: stage.destroy,
  };
}

const DEQUE_LABELS = {
  d10: '10',
  d20: '20',
  d30: '30',
  d40: '40',
  d50: '50',
  l1: 'L',
  e1: 'E',
  v: 'V',
  e2: 'E',
  l2: 'L',
};

const CODE = `
push_front(x):
    put x at the front

push_back(x):
    put x at the back

pop_front():
    take the front item off, return it

pop_back():
    take the back item off, return it

is_palindrome(word):
    put every letter in a deque
    while more than one is left:
        if pop_front() ≠ pop_back(): return no
    return yes
`;

const OPS = ['push_front', 'push_back', 'pop_front', 'pop_back'];

const opsFacts = (activeOp, note) => ({
  rows: OPS.map((op) => ({ label: `${op}()`, value: 'O(1)', active: op === activeOp })),
  note,
});

const palindromeFacts = (front, back, left, note) => ({
  rows: [
    { label: 'From the front', value: front },
    { label: 'From the back', value: back },
    { label: 'Letters left', value: left },
  ],
  note,
});

export const dequesLesson = {
  id: 'deques',
  title: 'Deques',
  createScene: (container) => createDequeScene(container, DEQUE_LABELS),
  cards: [createStepCard, createCodeCard(CODE), createFactsCard('At a glance')],
  steps: [
    {
      label: 'Open at both ends',
      kind: 'Concept',
      body: [
        'A stack lets you in and out at one end. A queue lets you in at one end and out at the other. A <strong>deque</strong> (say “deck”) is a double-ended queue: you can add or remove at <em>either</em> end.',
        'It has a front and a back, and a way in and out at each.',
      ],
      note: {
        title: 'Picture it',
        text: 'A train: carriages can be coupled or uncoupled at either end, never in the middle.',
      },
      state: { line: ['d20', 'd30', 'd40'], start: 1 },
      facts: opsFacts(null, 'Nothing in the middle is ever touched.'),
    },
    {
      label: 'push_back',
      kind: 'Operation',
      body: [
        '<strong>push_back(10)</strong> adds at the back. 10 becomes the new back; nothing else moves.',
        'So far this is just a queue’s enqueue.',
      ],
      state: {
        line: ['d10', 'd20', 'd30', 'd40'],
        start: 0,
        say: { back: 'push_back(10)' },
      },
      facts: opsFacts('push_back'),
      lines: [4, 5],
    },
    {
      label: 'push_front',
      kind: 'Operation',
      body: [
        '<strong>push_front(50)</strong> adds at the other end, in front of everything.',
        'A queue cannot do this: nobody is allowed to join at the front of a line.',
      ],
      state: {
        line: ['d10', 'd20', 'd30', 'd40', 'd50'],
        start: 0,
        say: { front: 'push_front(50)' },
      },
      facts: opsFacts('push_front'),
      lines: [1, 2],
    },
    {
      label: 'pop_front',
      kind: 'Operation',
      body: [
        '<strong>pop_front()</strong> takes the front item off and hands it back.',
        '50 went in at the front and came straight back out of it. Use only this end and a deque behaves as a <strong>stack</strong>.',
      ],
      state: {
        line: ['d10', 'd20', 'd30', 'd40'],
        start: 0,
        front: 'd50',
        say: { front: 'pop_front() → 50' },
      },
      facts: opsFacts('pop_front', 'In and out at one end: last in, first out.'),
      lines: [7, 8],
    },
    {
      label: 'pop_back',
      kind: 'Operation',
      body: [
        '<strong>pop_back()</strong> takes from the back instead.',
        'Push at one end and pop at the other and it is a <strong>queue</strong>. A deque is both, and every one of its four operations is O(1).',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'Only the ends change, so the length of the deque never matters.',
      },
      state: {
        line: ['d20', 'd30', 'd40'],
        start: 1,
        back: 'd10',
        say: { back: 'pop_back() → 10' },
      },
      facts: opsFacts('pop_back', 'In at one end, out at the other: first in, first out.'),
      lines: [10, 11],
    },
    {
      label: 'Using both ends',
      kind: 'Example',
      body: [
        'Some jobs need both ends at once. Is LEVEL a <strong>palindrome</strong>, a word that reads the same backwards?',
        'Put its letters in a deque. If it is one, the letter at the front must always match the letter at the back.',
      ],
      state: { line: ['l1', 'e1', 'v', 'e2', 'l2'], start: 0 },
      facts: palindromeFacts('–', '–', 5),
      lines: [13, 14],
    },
    {
      label: 'Compare the ends',
      kind: 'Example',
      body: [
        'Pop one letter from each end and compare them. L and L: they match, so carry on with what is left.',
        'Neither pop had to search for anything. Each took one step.',
      ],
      state: {
        line: ['e1', 'v', 'e2'],
        start: 1,
        back: 'l1',
        front: 'l2',
        say: { over: 'L = L' },
      },
      facts: palindromeFacts('L', 'L', 3, 'They match.'),
      lines: [15, 16],
    },
    {
      label: 'Until one is left',
      kind: 'Result',
      body: [
        'Again: E and E. They match too. One letter is left, and a single letter has nothing to disagree with.',
        'LEVEL is a palindrome, found by working inwards from both ends.',
      ],
      note: {
        title: 'Where you meet them',
        text: 'Undo histories with a size limit, sliding-window maximums, schedulers that take work from either end.',
      },
      state: {
        line: ['v'],
        start: 2,
        back: 'e1',
        front: 'e2',
        say: { over: 'E = E: palindrome' },
      },
      facts: palindromeFacts('E', 'E', 1, 'LEVEL is a palindrome.'),
      lines: [15, 16, 17],
    },
  ],
};
