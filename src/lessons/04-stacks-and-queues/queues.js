import { SCENE_DEFS, defaultIso } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  blockMarkup,
  centerPivot,
  hatchPlate,
  setTagText,
  slabMarkup,
  tagMarkup,
} from '../../engine/shapes.js';
import { createCodeCard, createStepCard } from '../../ui/cards.js';
import { feedArrowMarkup, joinCls } from './_scene.js';

const LANE = { w: 412.5, d: 137.5, r: 14 };
const FLOOR_Z = -30;
const BLOCK_DIMS = { w: 60, d: 60, h: 40 };
const SLOT_STEP = 76;
const FRONT_X = LANE.w - 26 - BLOCK_DIMS.w;
const LANE_Y = (LANE.d - BLOCK_DIMS.d) / 2;
const PEEK_Z = 12;
const TRAY = { side: 82.5, h: 22, r: 8 };
const INBOX_POS = { x: -137.5, y: 27.5 };
const OUTBOX_POS = { x: LANE.w + 55, y: 27.5 };
const TRAY_TOP_Z = FLOOR_Z + TRAY.h;
const TRAY_INSET = (TRAY.side - BLOCK_DIMS.w) / 2;

const ARC_ANIM = { dur: 900, arc: 54, ease: 'inOut', land: 0.11 };
const DROP_ANIM = { ease: 'drop', dur: 520, land: 0.12 };
const POP_ANIM = { from: { s: 0.3 }, ease: 'back', dur: 400 };
const SLIDE_ANIM = { ease: 'inOut', dur: 440, gap: 110, after: 320 };
const CASCADE_TIMING = { appear: 320, wait: 90, clear: 520 };

function queueBandMarkup(z) {
  const { w, d } = LANE;
  const outer = defaultIso.plate({ x: 11, y: 11, z, w: w - 22, d: d - 22, r: 10 });
  const inner = defaultIso.plate({ x: 33, y: 33, z, w: w - 66, d: d - 66, r: 8 });
  const bandPath = `${outer.d}${inner.d}`;
  const botY = d - 33;
  const tiles = [
    { x: 11, y: botY, w: 86, d: 22 },
    { x: 101, y: botY, w: 104, d: 22, bold: true },
    { x: 209, y: botY, w: 104, d: 22 },
    { x: 317, y: botY, w: w - 328, d: 22, bold: true },
    { x: 11, y: 11, w: 150, d: 22 },
    { x: 165, y: 11, w: 120, d: 22 },
    { x: 289, y: 11, w: w - 300, d: 22 },
    { x: 11, y: 37, w: 22, d: d - 74 },
    { x: w - 33, y: 37, w: 22, d: d - 74, bold: true },
  ]
    .map((tile) => hatchPlate({ ...tile, z }))
    .join('');

  return `
    <clipPath id="queue-band"><path d="${bandPath}" clip-rule="evenodd"/></clipPath>
    <path class="f-blush-soft" d="${bandPath}" fill-rule="evenodd"/>
    <g clip-path="url(#queue-band)">${tiles}</g>`;
}

function createQueueScene(container, labelsById) {
  const stage = createStage(container, {
    view: [0, 0, 724, 424],
    origin: [236, 86],
    floor: FLOOR_Z,
    defs: SCENE_DEFS,
    label: 'Isometric diagram of a queue: blocks join a line at the rear and leave from the front',
  });

  const ids = Object.keys(labelsById);
  const blockPivot = centerPivot(BLOCK_DIMS);
  const trayMarkup = (label) =>
    slabMarkup({ w: TRAY.side, d: TRAY.side, h: TRAY.h, r: TRAY.r, label, text: 't-tray' });
  const arrowAnchor = { y: LANE.d / 2, z: -19 };

  stage.add('lane', {
    depth: 0,
    pivot: centerPivot(LANE),
    markup: slabMarkup({ ...LANE, h: 30, label: 'QUEUE', top: queueBandMarkup(30) }),
  });
  stage.add('inbox', { depth: 1, pivot: centerPivot({ w: TRAY.side, d: TRAY.side }), markup: trayMarkup('INPUT') });
  stage.add('outbox', { depth: 1, pivot: centerPivot({ w: TRAY.side, d: TRAY.side }), markup: trayMarkup('OUTPUT') });
  stage.add('feed-in', { depth: 2, markup: feedArrowMarkup({ from: INBOX_POS.x + TRAY.side, to: -5, ...arrowAnchor }) });
  stage.add('feed-out', { depth: 2, markup: feedArrowMarkup({ from: LANE.w, to: OUTBOX_POS.x - 5, ...arrowAnchor }) });

  for (const id of ids) {
    const label = labelsById[id];
    stage.add(id, {
      className: 'block',
      depth: 20,
      pivot: blockPivot,
      markup: blockMarkup({ ...BLOCK_DIMS, label, text: label.length <= 2 ? 't-value t-value--m' : 't-word' }),
    });
  }

  stage.add('front', { depth: 88, className: 'tag tag--coral', markup: tagMarkup({ lines: ['front'], dx: 12, dy: -50, w: 50 }) });
  stage.add('rear', { depth: 87, className: 'tag', markup: tagMarkup({ lines: ['rear'], dx: -58, dy: -50, w: 46 }) });
  stage.add('say-front', { depth: 90, className: 'tag', markup: tagMarkup({ lines: [''], dx: -56, dy: -58, w: 112 }), setText: setTagText });
  stage.add('say-out', { depth: 90, className: 'tag', markup: tagMarkup({ lines: [''], dx: -64, dy: 16, w: 128 }), setText: setTagText });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  function zoneOf(id) {
    if (!isVisible(id)) return 'nowhere';
    const { x } = stage.get(id).props;
    if (x < -40) return 'inbox';
    if (x > LANE.w) return 'outbox';
    return 'lane';
  }

  function pulseFeed(times) {
    let cursor = 0;
    return times.flatMap((t) => {
      const kf = [
        { x: 12, ease: 'out', dur: 170, delay: Math.max(0, t - cursor) },
        { x: 0, ease: 'inOut', dur: 340 },
      ];
      cursor = Math.max(t, cursor) + 510;
      return kf;
    });
  }

  function buildTransition({ line, inbox = null, out = null, peek = false, say = {}, cascade = false }, isIntro) {
    const introMs = (ms) => (isIntro ? ms : 0);
    const slotPos = (idx) => ({
      x: FRONT_X - idx * SLOT_STEP,
      y: LANE_Y,
      z: 0,
      g: 0,
      depth: 20 + (FRONT_X - idx * SLOT_STEP) / 10,
    });
    const inboxBlock = { x: INBOX_POS.x + TRAY_INSET, y: INBOX_POS.y + TRAY_INSET, z: TRAY_TOP_Z, g: TRAY_TOP_Z, depth: 15 };
    const outboxBlock = { x: OUTBOX_POS.x + TRAY_INSET, y: OUTBOX_POS.y + TRAY_INSET, z: TRAY_TOP_Z, g: TRAY_TOP_Z, depth: 70 };
    const topCenter = (pos, dz = 0) => ({ x: pos.x + BLOCK_DIMS.w / 2, y: pos.y + BLOCK_DIMS.d / 2, z: pos.z + BLOCK_DIMS.h + dz });
    const spots = [];

    stage.get('say-front').rides = peek ? line[0] : null;

    const targets = {
      lane: { x: 0, y: 0, z: FLOOR_Z, g: FLOOR_Z, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 },
      inbox: { x: INBOX_POS.x, y: INBOX_POS.y, z: FLOOR_Z, g: FLOOR_Z, enter: { z: 130 }, ease: 'drop', dur: 540, delay: introMs(180), land: 0.06 },
      outbox: { x: OUTBOX_POS.x, y: OUTBOX_POS.y, z: FLOOR_Z, g: FLOOR_Z, enter: { z: 130 }, ease: 'drop', dur: 540, delay: introMs(300), land: 0.06 },
      'feed-in': { x: 0, y: 0, z: 0, enter: { x: -16 }, ease: 'out', dur: 380, delay: introMs(760) },
      'feed-out': { x: 0, y: 0, z: 0, enter: { x: -16 }, ease: 'out', dur: 380, delay: introMs(860) },
    };

    const prevZones = Object.fromEntries(ids.map((id) => [id, zoneOf(id)]));
    const xOf = (id) => stage.get(id).props.x;
    const keep = new Set([...line, inbox, out]);
    const leaving = ids.filter((id) => !keep.has(id) && prevZones[id] !== 'nowhere');
    leaving.forEach((id, idx) => {
      const actor = stage.get(id);
      targets[id] = { o: 0, s: 0.5, z: actor.props.z + 26, ease: 'in', dur: 300, delay: idx * 60, cls: actor.cls };
    });

    const resetAt = introMs(820) + (leaving.length ? 360 + (leaving.length - 1) * 60 : 0);
    const inLane = line.filter((id) => prevZones[id] === 'lane');
    const allInLane = ids.filter((id) => prevZones[id] === 'lane');
    const frontMost = allInLane.length ? allInLane.reduce((a, b) => (xOf(a) > xOf(b) ? a : b)) : null;

    const smoothShift =
      inLane.every((id) => xOf(id) <= slotPos(line.indexOf(id)).x + 1) &&
      inLane.every((id, i) => i === 0 || xOf(inLane[i - 1]) > xOf(id)) &&
      line.every((id) => prevZones[id] !== 'outbox') &&
      (out === null || prevZones[out] !== 'lane' || out === frontMost) &&
      (inbox === null || prevZones[inbox] === 'nowhere' || prevZones[inbox] === 'inbox');

    let dealCount = 0;
    const deal = (props) => {
      dealCount += 1;
      return [{ o: 0, s: 0.5, ease: 'in', dur: 220 }, { ...props, enter: { z: 140 }, ...DROP_ANIM, delay: 100 + dealCount * 110 }];
    };

    const dequeued = smoothShift && out !== null && prevZones[out] === 'lane';
    const feedInTimes = [];
    let slideCount = 0;
    let cascadeCount = 0;
    const slotReadyAt = [];

    line.forEach((id, idx) => {
      const lifted = peek && idx === 0;
      const dest = { ...slotPos(idx), z: lifted ? PEEK_Z : 0, cls: joinCls(lifted && 'is-lifted is-active'), bob: lifted ? 3 : 0 };
      const from = prevZones[id];

      if (from === 'lane' && Math.abs(xOf(id) - dest.x) < 1) {
        targets[id] = { ...dest, ease: lifted ? 'back' : 'inOut', dur: 440 };
        slotReadyAt[idx] = 0;
      } else if (from === 'lane' && smoothShift) {
        const delay = (dequeued ? SLIDE_ANIM.after : 0) + slideCount * SLIDE_ANIM.gap;
        targets[id] = { ...dest, ease: SLIDE_ANIM.ease, dur: SLIDE_ANIM.dur, delay };
        slotReadyAt[idx] = delay + SLIDE_ANIM.dur;
        slideCount += 1;
      } else if (from === 'inbox' && smoothShift) {
        targets[id] = { ...dest, ...ARC_ANIM };
        feedInTimes.push(0);
        spots.push({ ...slotPos(idx), w: BLOCK_DIMS.w, d: BLOCK_DIMS.d, depth: 1.5, at: ARC_ANIM.dur - 40 });
        slotReadyAt[idx] = ARC_ANIM.dur;
      } else if (from === 'nowhere' && cascade) {
        const t = resetAt + cascadeCount * (CASCADE_TIMING.appear + CASCADE_TIMING.wait + CASCADE_TIMING.clear);
        const hopAt = t + CASCADE_TIMING.appear + CASCADE_TIMING.wait;
        targets[id] = [{ ...inboxBlock, ...POP_ANIM, dur: CASCADE_TIMING.appear, delay: t }, { ...dest, ...ARC_ANIM, delay: CASCADE_TIMING.wait }];
        feedInTimes.push(hopAt);
        slotReadyAt[idx] = hopAt + ARC_ANIM.dur;
        cascadeCount += 1;
      } else if (from === 'nowhere') {
        const delay = resetAt + idx * 170;
        targets[id] = { ...dest, enter: { z: 150 }, ...DROP_ANIM, delay };
        slotReadyAt[idx] = delay + DROP_ANIM.dur;
      } else {
        targets[id] = deal(dest);
        slotReadyAt[idx] = 320 + dealCount * 110 + DROP_ANIM.dur;
      }
    });

    if (out) {
      if (prevZones[out] === 'outbox') {
        targets[out] = outboxBlock;
      } else if (dequeued) {
        targets[out] = { ...outboxBlock, ...ARC_ANIM };
        spots.push({ x: outboxBlock.x, y: outboxBlock.y, z: TRAY_TOP_Z, w: BLOCK_DIMS.w, d: BLOCK_DIMS.d, depth: 1.5, at: ARC_ANIM.dur - 40 });
        targets['feed-out'] = pulseFeed([ARC_ANIM.dur * 0.45]);
      } else {
        targets[out] = prevZones[out] === 'nowhere' ? { ...outboxBlock, enter: { z: 140 }, ...DROP_ANIM, delay: resetAt } : deal(outboxBlock);
      }
    }

    if (inbox) {
      if (prevZones[inbox] === 'inbox') {
        targets[inbox] = inboxBlock;
      } else if (prevZones[inbox] === 'nowhere') {
        const delay = isIntro ? resetAt + line.length * 170 + 420 : 0;
        targets[inbox] = { ...inboxBlock, enter: { z: 140 }, ...DROP_ANIM, delay };
        spots.push({ x: inboxBlock.x, y: inboxBlock.y, z: TRAY_TOP_Z, w: BLOCK_DIMS.w, d: BLOCK_DIMS.d, depth: 1.5, at: delay + DROP_ANIM.dur - 40 });
      } else {
        targets[inbox] = deal(inboxBlock);
      }
    }

    if (feedInTimes.length) targets['feed-in'] = pulseFeed(feedInTimes);

    const placeMarker = (tagId, slotIdx, dz = 0) => {
      const pos = topCenter(slotPos(slotIdx), dz);
      const visible = stage.get(tagId).props.o > 0.001;
      if (prevZones[line[slotIdx]] === 'lane') {
        return visible
          ? { ...pos, ease: 'inOut', dur: 420, delay: Math.max(0, slotReadyAt[slotIdx] - 420) }
          : { ...pos, ...POP_ANIM, delay: slotReadyAt[slotIdx] };
      }
      if (tagId === 'rear' && visible && prevZones[line[slotIdx]] === 'inbox' && smoothShift) {
        return { ...pos, ease: 'inOut', dur: 420, delay: slotReadyAt[slotIdx] - 420 };
      }
      const pop = { ...pos, ...POP_ANIM, delay: slotReadyAt[slotIdx] - 60 };
      return visible ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...pop, delay: Math.max(0, pop.delay - 140) }] : pop;
    };

    if (line.length) {
      if (!peek) targets.front = placeMarker('front', 0);
      targets.rear = placeMarker('rear', line.length - 1, peek && line.length === 1 ? PEEK_Z : 0);
    }

    if (say.front) {
      targets['say-front'] = { ...topCenter(slotPos(0), PEEK_Z), text: say.front, ...POP_ANIM, delay: 260 };
    }
    if (say.out) {
      targets['say-out'] = {
        x: OUTBOX_POS.x + TRAY.side,
        y: OUTBOX_POS.y + TRAY.side / 2,
        z: -20,
        text: say.out,
        ...POP_ANIM,
        delay: dequeued ? ARC_ANIM.dur - 60 : 0,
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

function createOrderCard(ctrl) {
  const el = document.createElement('section');
  el.className = 'card order-card';
  el.innerHTML = `
    <h2 class="card__title">In and out</h2>
    <dl>
      <div><dt>Joined</dt><dd data-row="joined"></dd></div>
      <div><dt>Left</dt><dd data-row="left"></dd></div>
    </dl>
    <p class="order-card__note"></p>`;

  const rows = {
    joined: el.querySelector('[data-row="joined"]'),
    left: el.querySelector('[data-row="left"]'),
  };
  const noteEl = el.querySelector('.order-card__note');
  let prev = { joined: [], left: [] };

  function update(idx) {
    const { joined, left } = ctrl.lesson.steps[idx].order;
    for (const [k, list] of Object.entries({ joined, left })) {
      const samePrefix = list.slice(0, prev[k].length).join() === prev[k].join() ? prev[k].length : 0;
      rows[k].innerHTML = list.length
        ? list.map((item, i) => `<span class="chip${i >= samePrefix ? ' is-new' : ''}">${item}</span>`).join('')
        : '<span class="order-card__none">nobody yet</span>';
    }
    noteEl.textContent =
      left.length > 1
        ? 'They leave in the order they joined.'
        : left.length
          ? 'The first to join is the first to leave.'
          : 'Nothing has left yet.';
    prev = { joined, left };
  }

  return { el, update };
}

const QUEUE_ITEMS = {
  q10: '10',
  q20: '20',
  q30: '30',
  q40: '40',
  j1: 'doc',
  j2: 'photo',
  j3: 'pdf',
};

const PSEUDOCODE = `
enqueue(x):
    put x at the rear

dequeue():
    if the queue is empty: error
    take the front item off
    return it

front():
    return the front item, leaving it there
`;

export const queuesLesson = {
  id: 'queues',
  title: 'Queues',
  createScene: (container) => createQueueScene(container, QUEUE_ITEMS),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createOrderCard],
  steps: [
    {
      label: 'What is a queue?',
      kind: 'Concept',
      body: [
        'A queue is a line. You join at the back and you leave from the front, and nobody jumps ahead.',
        'So the first item in is the first one out: <strong>FIFO</strong>, first in, first out.',
      ],
      note: {
        title: 'Picture it',
        text: 'The line at a checkout. Whoever has waited longest is served next.',
      },
      state: { line: ['q10', 'q20', 'q30'], inbox: 'q40' },
      order: { joined: ['10', '20', '30'], left: [] },
    },
    {
      label: 'Enqueue',
      kind: 'Operation',
      body: [
        '<strong>enqueue(x)</strong> adds a new item at the <strong>rear</strong>. Here 40 leaves the input tray and joins the back of the line.',
        'Nobody already waiting has to move.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1): one step, however long the line is.',
      },
      state: { line: ['q10', 'q20', 'q30', 'q40'] },
      order: { joined: ['10', '20', '30', '40'], left: [] },
      lines: [1, 2],
    },
    {
      label: 'Front',
      kind: 'Operation',
      body: [
        '<strong>front()</strong> tells you who is next without taking them out of the line. You will also see it called <em>peek</em>.',
        'The queue is exactly as it was afterwards.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1): the front is always in the same place.',
      },
      state: {
        line: ['q10', 'q20', 'q30', 'q40'],
        peek: true,
        say: { front: 'front() → 10' },
      },
      order: { joined: ['10', '20', '30', '40'], left: [] },
      lines: [9, 10],
    },
    {
      label: 'Dequeue',
      kind: 'Operation',
      body: [
        '<strong>dequeue()</strong> removes the item at the <strong>front</strong> and hands it back. 10 has waited longest, so 10 goes.',
        'Everyone behind moves up one place, and 20 is now at the front.',
      ],
      note: {
        title: 'Watch out',
        icon: 'alert',
        text: 'Dequeuing from an empty queue is an error.',
      },
      state: {
        line: ['q20', 'q30', 'q40'],
        out: 'q10',
        say: { out: 'dequeue() → 10' },
      },
      order: { joined: ['10', '20', '30', '40'], left: ['10'] },
      lines: [4, 5, 6, 7],
    },
    {
      label: 'First in, first out',
      kind: 'Idea',
      body: [
        'Dequeue again and 20 comes out. They joined as 10, 20, 30, 40 and they are leaving as 10, 20, …',
        'A queue gives things back in exactly the order they arrived. A stack gives them back in reverse.',
      ],
      note: {
        title: 'Notice',
        text: 'You add at one end and remove at the other. A stack does both at the same end.',
      },
      state: {
        line: ['q30', 'q40'],
        out: 'q20',
        say: { out: 'dequeue() → 20' },
      },
      order: { joined: ['10', '20', '30', '40'], left: ['10', '20'] },
      lines: [4, 5, 6, 7],
    },
    {
      label: 'Where you meet them',
      kind: 'In practice',
      body: [
        'Whenever work arrives faster than it can be done, it waits in a queue. Send three files to a printer and they come out in the order you sent them.',
        'Requests to a web server, keys you have typed, messages between programs: all queued.',
      ],
      note: {
        title: 'By the way',
        text: 'Exploring a maze level by level, or a graph breadth-first, also runs on a queue.',
      },
      state: { line: ['j1', 'j2', 'j3'], cascade: true },
      order: { joined: ['doc', 'photo', 'pdf'], left: [] },
    },
  ],
};
