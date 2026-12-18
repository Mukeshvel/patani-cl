import { SCENE_DEFS, defaultIso, pointsToPath, round2 } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  BLOCK_PIVOT,
  BLOCK_SIZE,
  CELL_STEP,
  DROP_PRESET,
  POP_PRESET,
  STRIP_DEPTH,
  STRIP_PAD_X,
  STRIP_PAD_Y,
  arrayStrip,
  blockMarkup,
  cellPos,
  cellTopCenter,
  centerPivot,
  hatchPlate,
  setTagText,
  slabMarkup,
  stripFrontCenter,
  stripWidth,
  tagMarkup,
  valueBlockMarkup,
  wireframeEdges,
} from '../../engine/shapes.js';

const OP_ICONS = {
  plus: `<path d="M12 5v14"/><path d="M5 12h14"/>`,
  minus: `<path d="M5 12h14"/>`,
  eye: `<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800"/>`,
  hash: `<path d="M4.500 9h15"/><path d="M4.500 15h15"/><path d="M10 4 8.500 20"/><path d="M15.500 4 14 20"/>`,
  square: `<rect x="5" y="5" width="14" height="14" rx="2"/>`,
};

export const joinCls = (...list) => list.filter(Boolean).join(' ');
const r1 = (n) => Math.round(n * 10) / 10;

export function feedArrowMarkup({ from, to, y, z }) {
  const p0 = defaultIso.project(from, y, z);
  const p1 = defaultIso.project(to, y, z);
  const fwd = [defaultIso.cx, defaultIso.sy];
  const perp = [-defaultIso.sy, defaultIso.cx];
  const base = [p1[0] - fwd[0] * 19, p1[1] - fwd[1] * 19];
  const head = [p1, [base[0] + perp[0] * 10, base[1] + perp[1] * 10], [base[0] - perp[0] * 10, base[1] - perp[1] * 10]];
  return `
    <g class="feed">
      <path class="s-arrow" d="${pointsToPath([p0, base], false)}"/>
      <path class="f-ink s-ink" d="${pointsToPath(head)}"/>
    </g>`;
}

export function drawTranslate(props, el) {
  el.setAttribute('transform', `translate(${round2(props.tx ?? 0)} ${round2(props.ty ?? 0)})`);
}

export function stackBandMarkup(z) {
  const outer = defaultIso.plate({ x: 11, y: 11, z, w: 198, d: 198, r: 10 });
  const inner = defaultIso.plate({ x: 38, y: 38, z, w: 144, d: 144, r: 8 });
  const bandPath = `${outer.d}${inner.d}`;
  const tiles = [
    { x: 11, y: 182, w: 47, d: 27 },
    { x: 62, y: 182, w: 72, d: 27, bold: true },
    { x: 138, y: 182, w: 71, d: 27 },
    { x: 182, y: 138, w: 27, d: 71 },
    { x: 182, y: 62, w: 27, d: 72, bold: true },
    { x: 182, y: 11, w: 27, d: 47 },
    { x: 11, y: 122, w: 27, d: 56 },
    { x: 11, y: 11, w: 27, d: 107 },
    { x: 42, y: 11, w: 74, d: 27 },
    { x: 120, y: 11, w: 58, d: 27 },
  ]
    .map((tile) => hatchPlate({ ...tile, z }))
    .join('');

  return `
    <clipPath id="sc-band"><path d="${bandPath}" clip-rule="evenodd"/></clipPath>
    <path class="f-blush-soft" d="${bandPath}" fill-rule="evenodd"/>
    <g clip-path="url(#sc-band)">${tiles}</g>`;
}

const FLOOR_Z = -40;
const BLOCK_DIMS = { w: 80, d: 80, h: 41 };
const STACK_STEP_Z = 53;
const STACK_XY = 54;
const GUIDE = { at: 46, side: 96 };
const PEEK_Z = 12;
const GUIDE_H = 222;
const TRAY = { side: 110, h: 26, r: 9 };
const INBOX_POS = { x: -192.5, y: 55 };
const OUTBOX_POS = { x: 275, y: 55 };
const TRAY_TOP_Z = FLOOR_Z + TRAY.h;
const TRAY_INSET = (TRAY.side - BLOCK_DIMS.w) / 2;

const STACK_OPS = [
  { id: 'push', label: 'Push (x)', icon: 'plus' },
  { id: 'pop', label: 'Pop ()', icon: 'minus' },
  { id: 'top', label: 'Top ()', icon: 'eye' },
  { id: 'size', label: 'Size ()', icon: 'hash' },
  { id: 'empty', label: 'Empty ()', icon: 'square' },
];

const ARC_ANIM = { dur: 900, arc: 64, ease: 'inOut', land: 0.11 };
const DROP_ANIM = { ease: 'drop', dur: 540, land: 0.12 };
const CASCADE_TIMING = { appear: 320, wait: 90, clear: 520 };
const POP_ANIM = { from: { s: 0.3 }, ease: 'back', dur: 400 };

function opsPanelMarkup(iso) {
  const [rightX] = iso.project(GUIDE.at + GUIDE.side, GUIDE.at, 0);
  const box = { x: r1(rightX + 70), y: 25, w: 147, h: 226, head: 30 };
  const connY = box.y + 96;

  const rows = STACK_OPS.map((op, i) => {
    const y = 44 + i * 35.5;
    return `
      <g class="ops__row" data-op="${op.id}">
        <rect x="14" y="${y}" width="119" height="28" rx="6.500"/>
        <svg class="ops__icon" x="24" y="${y + 6.5}" width="15" height="15" viewBox="0 0 24 24">${OP_ICONS[op.icon]}</svg>
        <text x="52" y="${y + 14.5}">${op.label}</text>
      </g>`;
  }).join('');

  return `
    <path class="s-lead s-lead--dash" d="M${r1(rightX)} 205H${r1(rightX + 30)}"/>
    <path class="s-lead" d="M${r1(rightX + 30)} 205H${box.x - 39}q9 0 9 -9V${connY + 9}q0 -9 9 -9H${box.x}"/>
    <circle class="tag__dot" cx="${r1(rightX)}" cy="205" r="4.300"/>
    <g class="ops" transform="translate(${box.x} ${box.y})">
      <rect class="ops__frame" width="${box.w}" height="${box.h}" rx="11"/>
      <path class="ops__head" d="M0 ${box.head}V11A11 11 0 0 1 11 0H${box.w - 11}A11 11 0 0 1 ${box.w} 11V${box.head}Z"/>
      <text class="ops__title" x="14" y="16">OPERATIONS</text>
      ${rows}
      <rect class="ops__outline" width="${box.w}" height="${box.h}" rx="11"/>
    </g>
    <circle class="tag__dot" cx="${box.x}" cy="${connY}" r="4.300"/>`;
}

function drawGuide(props, el, { iso }) {
  const [px, py] = iso.project(props.x ?? 0, props.y ?? 0, props.z ?? 0);
  el.setAttribute('transform', `translate(${r1(px)} ${r1(py)})`);
  const paths = el.lastElementChild.children;
  wireframeEdges({ w: GUIDE.side, d: GUIDE.side, h: Math.max(props.h, 0.5) }).forEach((d, i) =>
    paths[i].setAttribute('d', d)
  );
}

export function createStackScene(container, labelsById) {
  const stage = createStage(container, {
    view: [0, -8, 664, 484],
    origin: [342, 194],
    floor: FLOOR_Z,
    defs: SCENE_DEFS,
    label: 'Isometric diagram of a stack: blocks arrive on an input tray, pile up in a tower and leave by an output tray',
  });

  const blockIds = new Set();
  const blockPivot = centerPivot(BLOCK_DIMS);
  const trayMarkup = (label) =>
    slabMarkup({ w: TRAY.side, d: TRAY.side, h: TRAY.h, r: TRAY.r, label, text: 't-tray' });
  const arrowAnchor = { y: 110, z: -27 };

  stage.add('platform', {
    depth: 0,
    pivot: centerPivot({ w: 220, d: 220 }),
    markup: slabMarkup({ w: 220, d: 220, h: 40, r: 16, label: 'STACK SYSTEM', top: stackBandMarkup(40) }),
  });
  stage.add('inbox', { depth: 1, pivot: centerPivot({ w: TRAY.side, d: TRAY.side }), markup: trayMarkup('INPUT') });
  stage.add('outbox', { depth: 1, pivot: centerPivot({ w: TRAY.side, d: TRAY.side }), markup: trayMarkup('OUTPUT') });
  stage.add('feed-in', { depth: 2, markup: feedArrowMarkup({ from: INBOX_POS.x + TRAY.side, to: -33, ...arrowAnchor }) });
  stage.add('feed-out', { depth: 2, markup: feedArrowMarkup({ from: 220, to: OUTBOX_POS.x - 17, ...arrowAnchor }) });
  stage.add('guide', {
    depth: 3,
    props: { h: 0 },
    draw: drawGuide,
    markup: `<path class="f-ink s-ink" d="${defaultIso.plate({ x: 0, y: 0, z: 0, w: GUIDE.side, d: GUIDE.side }).d}"/><g class="s-dash"><path/><path/><path/><path/></g>`,
  });
  stage.add('lifo', {
    depth: 4,
    className: 'tag',
    markup: tagMarkup({ lines: ['Stack', '(LIFO)'], dx: -112, dy: -40, w: 76 }),
  });

  const opsActor = stage.add('ops', {
    depth: 4,
    draw: drawTranslate,
    props: { tx: 0, ty: 0 },
    markup: opsPanelMarkup(stage.iso),
  });
  const setActiveOp = (op) => {
    for (const row of opsActor.el.querySelectorAll('.ops__row')) {
      row.classList.toggle('is-active', row.dataset.op === op);
    }
  };

  stage.add('top', { depth: 88, className: 'tag tag--coral', markup: tagMarkup({ lines: ['top'], dx: -56, dy: -13.5, w: 38 }) });
  stage.add('say-top', { depth: 90, className: 'tag', markup: tagMarkup({ lines: [''], dx: -52, dy: -56, w: 104 }), setText: setTagText });
  stage.add('say-out', { depth: 90, className: 'tag', markup: tagMarkup({ lines: [''], dx: -52, dy: 16, w: 104 }), setText: setTagText });

  for (const [id, label] of Object.entries(labelsById)) {
    blockIds.add(id);
    stage.add(id, {
      className: 'block',
      depth: 20,
      pivot: blockPivot,
      markup: blockMarkup({ ...BLOCK_DIMS, label, text: label.length <= 3 ? 't-value' : 't-word' }),
    });
  }

  function zoneOf(id) {
    const { props } = stage.get(id);
    if (props.o <= 0.001) return 'nowhere';
    if (props.x < -40) return 'inbox';
    if (props.x > 220) return 'outbox';
    return 'tower';
  }

  function pulseFeed(times) {
    let cursor = 0;
    return times.flatMap((t) => {
      const kf = [
        { x: 15, ease: 'out', dur: 170, delay: Math.max(0, t - cursor) },
        { x: 0, ease: 'inOut', dur: 340 },
      ];
      cursor = Math.max(t, cursor) + 510;
      return kf;
    });
  }

  function buildTransition({ stack, inbox = null, out = [], peek = false, say = {}, cascade = false }, isIntro) {
    const introMs = (ms) => (isIntro ? ms : 0);
    const topIdx = stack.length - 1;
    const inboxBlock = { x: INBOX_POS.x + TRAY_INSET, y: INBOX_POS.y + TRAY_INSET, z: TRAY_TOP_Z, g: TRAY_TOP_Z };
    const fxMap = {};
    const addFx = (id, fx) => (fxMap[id] ??= []).push(fx);
    const spots = [];

    stage.get('top').rides = stage.get('say-top').rides = peek ? stack[topIdx] : null;

    const targets = {
      platform: { x: 0, y: 0, z: FLOOR_Z, g: FLOOR_Z, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 },
      inbox: { x: INBOX_POS.x, y: INBOX_POS.y, z: FLOOR_Z, g: FLOOR_Z, enter: { z: 130 }, ease: 'drop', dur: 540, delay: introMs(180), land: 0.06 },
      outbox: { x: OUTBOX_POS.x, y: OUTBOX_POS.y, z: FLOOR_Z, g: FLOOR_Z, enter: { z: 130 }, ease: 'drop', dur: 540, delay: introMs(300), land: 0.06 },
      'feed-in': { x: 0, y: 0, z: 0, enter: { x: -20 }, ease: 'out', dur: 380, delay: introMs(760) },
      'feed-out': { x: 0, y: 0, z: 0, enter: { x: -20 }, ease: 'out', dur: 380, delay: introMs(860) },
      guide: { x: GUIDE.at, y: GUIDE.at, z: 0, h: GUIDE_H, from: { h: 0 }, ease: 'out', dur: 760, delay: introMs(620) },
      lifo: { x: GUIDE.at, y: GUIDE.at + GUIDE.side, z: GUIDE_H, ...POP_ANIM, delay: introMs(1300) },
      ops: { tx: 0, ty: 0, from: { tx: 30 }, ease: 'out', dur: 560, delay: introMs(1450) },
    };

    const keep = new Set([...stack, ...out, inbox]);
    const leaving = [...blockIds].filter((id) => !keep.has(id) && zoneOf(id) !== 'nowhere');
    leaving.sort((a, b) => stage.get(b).props.z - stage.get(a).props.z).forEach((id, idx) => {
      const actor = stage.get(id);
      targets[id] = { o: 0, s: 0.5, z: actor.props.z + 26, ease: 'in', dur: 300, delay: idx * 60, cls: actor.cls };
    });

    const resetAt = introMs(840) + (leaving.length ? 360 + (leaving.length - 1) * 60 : 0);
    const destZone = (id) => (stack.includes(id) ? 'tower' : out.includes(id) ? 'outbox' : 'inbox');
    const movers = [...stack, ...out, inbox].filter((id) => id && zoneOf(id) !== 'nowhere' && zoneOf(id) !== destZone(id));
    const singleHop = movers.length <= 1 && movers.every((id) => zoneOf(id) === 'tower' || destZone(id) === 'tower');

    let dealCount = 0;
    const deal = (props) => {
      dealCount += 1;
      return [{ o: 0, s: 0.5, ease: 'in', dur: 220 }, { ...props, enter: { z: 150 }, ...DROP_ANIM, delay: 100 + dealCount * 120 }];
    };
    const dealEnd = () => 320 + dealCount * 120 + DROP_ANIM.dur;

    const feedInTimes = [];
    const arrivals = [];
    let didPop = false;

    stack.forEach((id, idx) => {
      const lifted = peek && idx === topIdx;
      const dest = {
        x: STACK_XY,
        y: STACK_XY,
        z: idx * STACK_STEP_Z + (lifted ? PEEK_Z : 0),
        g: idx * STACK_STEP_Z,
        depth: 20 + idx,
        cls: joinCls((idx > 0 || lifted) && 'is-lifted', idx < topIdx && 'is-covered', lifted && 'is-active'),
      };
      const from = zoneOf(id);

      if (from === 'tower') {
        const unchanged = Math.abs(stage.get(id).props.z - dest.z) < 0.5;
        targets[id] = { ...dest, ease: lifted ? 'back' : 'inOut', dur: unchanged ? 0 : 440, bob: lifted ? 3 : 0 };
      } else if (from === 'nowhere' && cascade) {
        const t = resetAt + arrivals.length * (CASCADE_TIMING.appear + CASCADE_TIMING.wait + CASCADE_TIMING.clear);
        const hopAt = t + CASCADE_TIMING.appear + CASCADE_TIMING.wait;
        targets[id] = [{ ...inboxBlock, depth: 60, ...POP_ANIM, dur: CASCADE_TIMING.appear, delay: t }, { ...dest, ...ARC_ANIM, delay: CASCADE_TIMING.wait }];
        feedInTimes.push(hopAt);
        arrivals.push({ slot: idx, time: hopAt + ARC_ANIM.dur });
      } else if (from === 'nowhere') {
        const t = resetAt + arrivals.length * 240;
        targets[id] = { ...dest, enter: { z: 170 }, ...DROP_ANIM, delay: t };
        arrivals.push({ slot: idx, time: t + DROP_ANIM.dur });
      } else if (singleHop) {
        targets[id] = { ...dest, ...ARC_ANIM };
        if (from === 'inbox') feedInTimes.push(0);
        arrivals.push({ slot: idx, time: ARC_ANIM.dur });
      } else {
        targets[id] = deal(dest);
        arrivals.push({ slot: idx, time: dealEnd() });
      }
    });

    for (const { slot, time } of arrivals) {
      stack.slice(0, slot).forEach((id, i) => {
        const dist = slot - i - 1;
        addFx(id, { type: 'squash', at: time + dist * 45, amp: 0.055 * 0.7 ** dist });
      });
      const belowId = stack[slot - 1];
      if (!belowId) continue;
      const frames = [].concat(targets[belowId]);
      const last = frames[frames.length - 1];
      const elapsed = frames.reduce((sum, f) => sum + (f.delay ?? 0) + (f.dur ?? 0), 0);
      frames[frames.length - 1] = { ...last, cls: last.cls.replace('is-covered', '').trim() };
      targets[belowId] = [...frames, { cls: last.cls, delay: Math.max(0, time - 130 - elapsed) }];
    }

    out.forEach((id, idx) => {
      const dest = {
        x: OUTBOX_POS.x + TRAY_INSET,
        y: OUTBOX_POS.y + TRAY_INSET,
        z: TRAY_TOP_Z + idx * STACK_STEP_Z,
        g: TRAY_TOP_Z + idx * STACK_STEP_Z,
        depth: 50 + idx,
        cls: joinCls(idx > 0 && 'is-lifted', idx < out.length - 1 && 'is-covered'),
      };
      const from = zoneOf(id);
      if (from === 'outbox') {
        targets[id] = { ...dest, dur: 420, delay: idx < out.length - 1 ? ARC_ANIM.dur - 150 : 0 };
      } else if (from === 'nowhere') {
        targets[id] = { ...dest, enter: { z: 150 }, ...DROP_ANIM, delay: resetAt + idx * 220 };
      } else if (singleHop) {
        targets[id] = { ...dest, ...ARC_ANIM, arc: 56 };
        didPop = true;
        out.slice(0, idx).forEach((belowId, i) => addFx(belowId, { type: 'squash', at: ARC_ANIM.dur + (idx - i - 1) * 45, amp: 0.055 }));
        spots.push({ x: dest.x, y: dest.y, z: TRAY_TOP_Z, w: BLOCK_DIMS.w, d: BLOCK_DIMS.d, depth: 1.5, at: ARC_ANIM.dur - 40 });
      } else {
        targets[id] = deal(dest);
      }
    });

    if (didPop) {
      stack.slice().reverse().forEach((id, i) => addFx(id, { type: 'squash', at: 130 + i * 45, amp: -0.035 }));
    }

    if (inbox) {
      const from = zoneOf(inbox);
      if (from === 'nowhere') {
        const delay = isIntro ? 1800 : feedInTimes.includes(0) ? 380 : 0;
        targets[inbox] = { ...inboxBlock, depth: 40, enter: { z: 140 }, ...DROP_ANIM, dur: 500, delay };
        spots.push({ x: inboxBlock.x, y: inboxBlock.y, z: TRAY_TOP_Z, w: BLOCK_DIMS.w, d: BLOCK_DIMS.d, depth: 1.5, at: delay + 460 });
      } else {
        targets[inbox] = from === 'inbox' ? { ...inboxBlock, depth: 40 } : singleHop ? { ...inboxBlock, depth: 40, ...ARC_ANIM } : deal({ ...inboxBlock, depth: 40 });
      }
    }

    if (feedInTimes.length) targets['feed-in'] = pulseFeed(feedInTimes);
    if (didPop) targets['feed-out'] = pulseFeed([ARC_ANIM.dur * 0.45]);

    if (stack.length) {
      const topPos = (slot) => ({ x: STACK_XY, y: STACK_XY + BLOCK_DIMS.d, z: slot * STACK_STEP_Z + BLOCK_DIMS.h / 2, o: 1, s: 1 });
      const topVisible = stage.get('top').props.o > 0.001;
      if (arrivals.length) {
        const frames = [];
        let cursor = 0;
        if (topVisible && !stack.some((id) => zoneOf(id) === 'tower')) {
          frames.push({ o: 0, s: 0.3, ease: 'in', dur: 180 });
          cursor = 180;
        }
        for (const { slot, time } of [...arrivals].sort((a, b) => a.time - b.time)) {
          const at = Math.max(cursor, time - 90);
          frames.push({ ...topPos(slot), z: topPos(slot).z + (peek && slot === topIdx ? PEEK_Z : 0), ...POP_ANIM, dur: 360, delay: at - cursor });
          cursor = at + 360;
        }
        targets.top = frames;
      } else {
        const pos = { ...topPos(topIdx), z: topPos(topIdx).z + (peek ? PEEK_Z : 0) };
        targets.top = topVisible ? { ...pos, ease: 'inOut', dur: 420, delay: didPop ? 120 : 0 } : { ...pos, ...POP_ANIM };
      }
    }

    const topZ = Math.max(stack.length, 1) * STACK_STEP_Z - (STACK_STEP_Z - BLOCK_DIMS.h) + (peek ? PEEK_Z : 0);
    if (say.top) {
      targets['say-top'] = { x: STACK_XY + BLOCK_DIMS.w / 2, y: STACK_XY + BLOCK_DIMS.d / 2, z: topZ, text: say.top, ...POP_ANIM, delay: 260 };
    }
    if (say.out) {
      const delay = didPop ? ARC_ANIM.dur - 60 : 0;
      targets['say-out'] = { x: OUTBOX_POS.x + TRAY.side, y: OUTBOX_POS.y + TRAY.side / 2, z: -30, text: say.out, ...POP_ANIM, delay };
      if (stage.get('say-out').props.o > 0.5) addFx('say-out', { type: 'squash', at: delay, amp: -0.16 });
    }

    for (const [id, fx] of Object.entries(fxMap)) {
      const spec = targets[id];
      if (spec) {
        if (Array.isArray(spec)) spec[0] = { ...spec[0], fx };
        else targets[id] = { ...spec, fx };
      }
    }

    return { targets, spots };
  }

  return {
    show(state, { animate = true, intro = false } = {}) {
      const { targets, spots } = buildTransition(state, intro);
      setActiveOp(state.op ?? null);
      stage.set(targets, { animate });
      if (animate) spots.forEach(stage.spot);
    },
    destroy: stage.destroy,
  };
}

export function queueBandMarkup(z, lane = { w: 412.5, d: 137.5 }) {
  const { w, d } = lane;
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

const BAND_WINDOW = {
  markup: `<path class="f-blush"/><path fill="url(#sc-hatch-band-bold)"/><path class="window__rim"/>`,
  draw({ x0, x1, y0 = 0 }, el, { iso }) {
    const y = y0 + STRIP_PAD_Y + CELL_STEP + 8;
    const d = pointsToPath([iso.project(x0, y, 0), iso.project(x1, y, 0), iso.project(x1, y + 16, 0), iso.project(x0, y + 16, 0)]);
    for (const child of el.children) child.setAttribute('d', d);
  },
  span: (fromIdx, toIdx, x0 = 0) => ({
    x0: x0 + STRIP_PAD_X + fromIdx * CELL_STEP + 3,
    x1: x0 + STRIP_PAD_X + (toIdx + 1) * CELL_STEP - 3,
  }),
};

function seqFrames(frames) {
  let cursor = 0;
  return frames.map(({ at, ...rest }) => {
    const delay = Math.max(0, at - cursor);
    cursor = Math.max(at, cursor) + rest.dur;
    return { ...rest, delay };
  });
}

export function createArrayCellsScene(container, { values, cells, face, behind = null, markers = [] }) {
  const ids = Object.keys(values);
  const wMax = stripWidth(Math.max(cells, behind?.cells ?? 0));
  const backRows = behind?.rows ?? 1;
  const backD = behind ? STRIP_PAD_Y * 2 + backRows * CELL_STEP : 0;
  const frontY = behind ? backD + 55 : 0;
  const totalD = wMax + frontY + STRIP_DEPTH;
  const origin = [Math.round((frontY + STRIP_DEPTH) * 0.9063 + 55), behind ? 150 : 210];

  const stage = createStage(container, {
    view: [0, 0, Math.round(totalD * 0.9063 + 110), Math.round(origin[1] + totalD * 0.4226 + 120)],
    origin,
    floor: -30,
    defs: SCENE_DEFS,
    room: { above: 150 },
    label: behind
      ? `Isometric diagram of a row of ${cells} values being sorted, with a second row behind it to sort into`
      : `Isometric diagram of a row of ${cells} values being sorted`,
  });

  const frontStrip = arrayStrip({ cells, face: face && ((i) => String(face(i))) });
  if (behind) {
    const backFace = behind.face ? (i) => String(behind.face(i)) : (i) => i;
    const cellY = STRIP_PAD_Y + (backRows - 1) * CELL_STEP;
    const top = Array.from(
      { length: behind.cells },
      (_, i) =>
        `<path class="cell" d="${defaultIso.plate({ x: STRIP_PAD_X + i * CELL_STEP + 3, y: cellY + 3, z: 30, w: CELL_STEP - 6, d: CELL_STEP - 6, r: 6 }).d}"/>`
    ).join('');
    const labels = Array.from({ length: behind.cells }, (_, i) => {
      const pt = defaultIso.project(STRIP_PAD_X + (i + 0.5) * CELL_STEP, backD, 15);
      return `<text class="t-face t-index" transform="${defaultIso.onFace.left(pt)}">${backFace(i)}</text>`;
    }).join('');
    const bw = stripWidth(behind.cells);
    stage.add('behind', {
      depth: 0,
      pivot: centerPivot({ w: bw, d: backD }),
      markup: slabMarkup({ w: bw, d: backD, h: 30, r: 14, top, face: labels }),
    });
  }

  stage.add('front', { depth: 1, pivot: frontStrip.pivot, markup: frontStrip.markup });

  for (let b = 0; b < 3; b++) {
    stage.add(`band-${b}`, {
      className: 'window',
      depth: 2,
      props: { x0: 0, x1: 0, y0: frontY },
      draw: BAND_WINDOW.draw,
      markup: BAND_WINDOW.markup,
    });
  }

  for (const id of ids) {
    const lbl = String(values[id]);
    stage.add(id, {
      className: 'block',
      depth: 60,
      pivot: BLOCK_PIVOT,
      markup: valueBlockMarkup(lbl, lbl.length > 2 ? 't-value t-value--s' : 't-value t-value--m'),
    });
  }

  markers.forEach((m, idx) => {
    const w = m.length * 7.4 + 22;
    stage.add(`mark-${m}`, {
      className: 'tag',
      depth: 900 + idx,
      markup: tagMarkup({ lines: [m], dx: -w / 2, dy: 16 + idx * 30, w }),
    });
  });

  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -76, dy: -64, w: 152 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const place = {
    main: ({ i }) => ({ ...cellPos(i, 0, frontY), depth: 60 + i }),
    back: ({ k, level }) => ({
      x: STRIP_PAD_X + k * CELL_STEP + (CELL_STEP - BLOCK_SIZE.w) / 2,
      y: STRIP_PAD_Y + (backRows - 1 - level) * CELL_STEP + (CELL_STEP - BLOCK_SIZE.w) / 2,
      z: 0,
      g: 0,
      depth: 20 + (backRows - 1 - level) * 15 + k,
    }),
    held: ({ i }) => ({ ...cellPos(i, 0, frontY), z: BLOCK_SIZE.h + 18, depth: 95 }),
  };
  const locPos = (loc) => place[loc.kind](loc);
  const locKey = (loc) => `${loc.kind}:${loc.i ?? loc.k}:${loc.level ?? 0}`;

  let prevKey = null;
  let prevLocs = new Map();

  function buildTargets(
    { key = null, after = null, row = [], piles = [], held = null, script = null, bands = [], marks = {}, lit = [], found = [], dim = [], say = null },
    isIntro
  ) {
    const baseDelay = isIntro ? 700 : 0;
    const stripDrop = { z: -30, g: -30, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 };
    const targets = { front: { x: 0, y: frontY, ...stripDrop, delay: behind && isIntro ? 160 : 0 } };
    if (behind) targets.behind = { x: 0, y: 0, ...stripDrop };

    const layout = new Map();
    row.forEach((id, i) => id && layout.set(id, { kind: 'main', i }));
    piles.forEach((pile, k) => pile.forEach((id, level) => layout.set(id, { kind: 'back', k, level })));
    if (held) layout.set(held.id, { kind: 'held', i: held.over });

    const clsOf = (id) =>
      joinCls(
        layout.get(id)?.kind === 'held' && 'is-lifted',
        found.includes(id) && 'is-found',
        lit.includes(id) && 'is-active',
        dim.includes(id) && 'is-out'
      );
    const propsOf = (id) => ({ ...locPos(layout.get(id)), cls: clsOf(id), bob: layout.get(id).kind === 'held' ? 3 : 0 });

    const notes = [];
    const markTrails = {};
    let maxEnd = baseDelay;

    if (script !== null && after !== null && after === prevKey && [...layout.keys()].every(isVisible)) {
      const simPos = new Map([...prevLocs].filter(([id]) => isVisible(id)).map(([id, loc]) => [id, locPos(loc)]));
      const tracks = new Map();
      const fxMap = new Map();
      const pushKf = (id, kf) => tracks.set(id, [...(tracks.get(id) ?? []), kf]);
      let clock = 160;

      const runAction = (act) => {
        if (act.swap) {
          const [a, b] = act.swap;
          const [pa, pb] = [simPos.get(a), simPos.get(b)];
          const arcZ = [BLOCK_SIZE.h + 18, BLOCK_SIZE.h * 2 + 32];
          [[a, pa, pb, 0], [b, pb, pa, 1]].forEach(([id, from, to, lane]) => {
            pushKf(id, { at: clock, x: to.x, y: to.y, z: to.z, g: 0, path: [[from.x, from.y, arcZ[lane]], [to.x, to.y, arcZ[lane]]], ease: 'inOut', dur: 760, land: 0.1, depth: 96 + lane, cls: 'is-lifted' });
            pushKf(id, { at: clock + 760, depth: to.depth, cls: '', dur: 1 });
          });
          simPos.set(a, pb).set(b, pa);
          return 900;
        }
        if (act.hop) {
          const from = simPos.get(act.hop);
          const to = locPos(layout.get(act.hop));
          const highZ = BLOCK_SIZE.h + 18;
          pushKf(act.hop, { at: clock, x: to.x, y: to.y, z: to.z, g: 0, path: [[from.x, from.y, Math.max(from.z, highZ)], [to.x, to.y, highZ]], ease: 'inOut', dur: 680, land: 0.1, depth: 95, cls: 'is-lifted' });
          pushKf(act.hop, { at: clock + 680, depth: to.depth, cls: '', dur: 1 });
          simPos.set(act.hop, to);
          return 760;
        }
        if (act.shift) {
          const to = act.to === undefined ? locPos(layout.get(act.shift)) : place.main({ i: act.to });
          pushKf(act.shift, { at: clock, ...to, ease: 'inOut', dur: 300 });
          simPos.set(act.shift, to);
          return 340;
        }
        if (act.lift) {
          const to = { ...simPos.get(act.lift), z: BLOCK_SIZE.h + 18, depth: 95 };
          pushKf(act.lift, { at: clock, ...to, cls: 'is-lifted', ease: 'out', dur: 300 });
          simPos.set(act.lift, to);
          return 340;
        }
        for (const id of act.look ?? []) {
          fxMap.set(id, [...(fxMap.get(id) ?? []), { type: 'hop', at: clock, amp: 7, dur: 260 }]);
        }
        if (act.note) notes.push({ at: clock, ...cellTopCenter(simPos.get(act.look[0]), 12), text: act.note });
        for (const [m, idx] of Object.entries(act.mark ?? {})) {
          (markTrails[m] ??= []).push({ at: clock, i: idx });
        }
        return 480;
      };

      for (const stepAct of script) clock += Array.isArray(stepAct) ? Math.max(...stepAct.map(runAction)) : runAction(stepAct);
      maxEnd = clock;

      for (const id of ids) {
        if (!layout.has(id)) continue;
        const kfs = tracks.get(id);
        if (!kfs) {
          targets[id] = { ...propsOf(id), dur: 300, fx: fxMap.get(id) };
          continue;
        }
        const last = kfs[kfs.length - 1];
        kfs.push({ at: Math.max(maxEnd - 1, last.at + last.dur), ...propsOf(id), dur: 1 });
        const seq = seqFrames(kfs);
        seq[0] = { ...seq[0], fx: fxMap.get(id) };
        targets[id] = seq;
      }
    } else {
      let idx = 0;
      for (const id of ids) {
        if (!layout.has(id)) continue;
        if (isVisible(id) && prevLocs.has(id) && locKey(prevLocs.get(id)) === locKey(layout.get(id))) {
          targets[id] = { ...propsOf(id), dur: 300 };
          continue;
        }
        const delay = baseDelay + 140 + idx++ * (isIntro ? 90 : 70) + (isVisible(id) ? 220 : 0);
        const dropIn = { ...propsOf(id), enter: { z: 140 }, ...DROP_PRESET, delay };
        targets[id] = isVisible(id)
          ? [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: stage.get(id).cls }, { ...dropIn, delay: Math.max(0, delay - 220) }]
          : dropIn;
        maxEnd = Math.max(maxEnd, delay + DROP_PRESET.dur);
      }
    }

    for (const id of ids) {
      if (layout.has(id) || !isVisible(id)) continue;
      const actor = stage.get(id);
      targets[id] = { z: actor.props.z + 70, o: 0, ease: 'in', dur: 360, cls: actor.cls };
    }

    bands.forEach(([from, to], idx) => {
      const span = { ...BAND_WINDOW.span(from, to), y0: frontY };
      targets[`band-${idx}`] = isVisible(`band-${idx}`)
        ? { ...span, ease: 'inOut', dur: 520, delay: Math.max(0, maxEnd - 400) }
        : { ...span, from: { x1: span.x0 + 8 }, ease: 'out', dur: 560, delay: maxEnd };
    });

    for (const m of markers) {
      const tagId = `mark-${m}`;
      const trail = (markTrails[m] ?? []).map(({ at, i }) => ({
        at,
        ...stripFrontCenter(i, 0, frontY),
        ...(isVisible(tagId) || at > (markTrails[m][0]?.at ?? 0) ? { ease: 'inOut', dur: 300 } : POP_PRESET),
      }));
      if (marks[m] === undefined) {
        if (trail.length) targets[tagId] = seqFrames([...trail, { at: maxEnd, o: 0, s: 0.3, ease: 'in', dur: 180 }]);
        continue;
      }
      const finalPos = { ...stripFrontCenter(marks[m], 0, frontY) };
      targets[tagId] = trail.length
        ? seqFrames([...trail, { at: maxEnd, ...finalPos, ease: 'inOut', dur: 300 }])
        : isVisible(tagId)
          ? { ...finalPos, ease: 'inOut', dur: 400, delay: Math.max(0, maxEnd - 300) }
          : { ...finalPos, ...POP_ANIM, delay: maxEnd };
    }

    if (say) notes.push({ at: maxEnd + 100, ...cellTopCenter(cellPos(say.over, 0, frontY), 12), text: say.text });
    if (notes.length) {
      const saySeq = [];
      notes.forEach((n, idx) => {
        if (idx || isVisible('say')) saySeq.push({ at: Math.max(0, n.at - 130), o: 0, s: 0.3, ease: 'in', dur: 130 });
        saySeq.push({ ...n, ...POP_PRESET });
      });
      if (!say) saySeq.push({ at: maxEnd + 500, o: 0, s: 0.3, ease: 'in', dur: 180 });
      targets.say = seqFrames(saySeq);
    }

    prevLocs = layout;
    prevKey = key;
    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}
