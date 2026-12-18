import { SCENE_DEFS, defaultIso, pointsToPath, round2 } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  centerPivot,
  drawIsoArrow,
  setTagText,
  slabMarkup,
  slabShellMarkup,
  tagMarkup,
  updateSlabShell,
} from '../../engine/shapes.js';
import { icon } from '../../ui/icons.js';

export const NODE_SINGLE = { w: 80, d: 52, h: 42, split: 51 };
const SINGLE_SOCKET = { x: 65.5, y: 26 };
const SINGLE_LANDING = { x: 15, y: 26 };

export const NODE_DOUBLE = { w: 96, d: 52, h: 42, cell: 22 };
const DOUBLE_LANES = {
  next: {
    socket: { x: 85, y: 38 },
    landing: { x: 4, y: 38 },
    stand: { x: 13, y: 38 },
    nothing: { x: NODE_DOUBLE.w + 34, y: 38 },
  },
  back: {
    socket: { x: 11, y: 14 },
    landing: { x: NODE_DOUBLE.w - 4, y: 14 },
    stand: { x: NODE_DOUBLE.w - 13, y: 14 },
    nothing: { x: -34, y: 14 },
  },
};

export function singleNodeMarkup(label) {
  const { w, d, h, split } = NODE_SINGLE;
  const p = defaultIso.prism({ x: 0, y: 0, z: 0, w, d, h });
  const topCell = defaultIso.plate({ x: split, y: 0, z: h, w: w - split, d });
  const faceCell = pointsToPath([
    defaultIso.project(split, d, 0),
    defaultIso.project(w, d, 0),
    defaultIso.project(w, d, h),
    defaultIso.project(split, d, h),
  ]);
  const splitLine = pointsToPath(
    [defaultIso.project(split, d, 0), defaultIso.project(split, d, h), defaultIso.project(split, 0, h)],
    false
  );
  const [sx, sy] = defaultIso.project(SINGLE_SOCKET.x, SINGLE_SOCKET.y, h);
  const r = 5 * Math.SQRT2;
  const shadow = `<path class="shadow" filter="url(#sc-soft)" d="${defaultIso.plate({ x: 0, y: 0, z: 0, w, d }).d}"/>`;

  return `
    ${shadow}
    <path class="block__face" d="${p.left.d}"/>
    <path class="node__cell" d="${faceCell}"/>
    <path class="block__side" d="${p.right.d}"/>
    <path class="block__hatch" d="${p.right.d}" fill="url(#sc-hatch-dense)"/>
    <path class="block__top" d="${p.top.d}"/>
    <path class="node__cell" d="${topCell.d}"/>
    <path class="s-ink s-hair" d="${splitLine}"/>
    <path class="block__rim" d="${p.top.d}"/>
    <path class="s-ink" d="${p.base}"/>
    <path class="s-ink" d="${p.edges.left}"/>
    <path class="s-ink" d="${p.edges.front}"/>
    <path class="s-ink" d="${p.edges.right}"/>
    <ellipse class="node__socket" cx="${round2(sx)}" cy="${round2(sy)}" rx="${round2(r * defaultIso.cx)}" ry="${round2(r * defaultIso.sy)}"/>
    <text class="t-face t-node" transform="${defaultIso.onFace.left(defaultIso.project(split / 2, d, h / 2))}">${label}</text>`;
}

function doubleNodeMarkup(label) {
  const { w, d, h, cell } = NODE_DOUBLE;
  const p = defaultIso.prism({ x: 0, y: 0, z: 0, w, d, h });
  const faceBand = (x0, x1) =>
    pointsToPath([
      defaultIso.project(x0, d, 0),
      defaultIso.project(x1, d, 0),
      defaultIso.project(x1, d, h),
      defaultIso.project(x0, d, h),
    ]);
  const splitLine = (x) =>
    pointsToPath([defaultIso.project(x, d, 0), defaultIso.project(x, d, h), defaultIso.project(x, 0, h)], false);
  const r = 5 * Math.SQRT2;
  const socketEl = ({ x, y }) => {
    const [cx, cy] = defaultIso.project(x, y, h);
    return `<ellipse class="node__socket" cx="${round2(cx)}" cy="${round2(cy)}" rx="${round2(r * defaultIso.cx)}" ry="${round2(r * defaultIso.sy)}"/>`;
  };
  const shadow = `<path class="shadow" filter="url(#sc-soft)" d="${defaultIso.plate({ x: 0, y: 0, z: 0, w, d }).d}"/>`;

  return `
    ${shadow}
    <path class="block__face" d="${p.left.d}"/>
    <path class="node__cell" d="${faceBand(0, cell)}"/>
    <path class="node__cell" d="${faceBand(w - cell, w)}"/>
    <path class="block__side" d="${p.right.d}"/>
    <path class="block__hatch" d="${p.right.d}" fill="url(#sc-hatch-dense)"/>
    <path class="block__top" d="${p.top.d}"/>
    <path class="node__cell" d="${defaultIso.plate({ x: 0, y: 0, z: h, w: cell, d }).d}"/>
    <path class="node__cell" d="${defaultIso.plate({ x: w - cell, y: 0, z: h, w: cell, d }).d}"/>
    <path class="s-ink s-hair" d="${splitLine(cell)}"/>
    <path class="s-ink s-hair" d="${splitLine(w - cell)}"/>
    <path class="block__rim" d="${p.top.d}"/>
    <path class="s-ink" d="${p.base}"/>
    <path class="s-ink" d="${p.edges.left}"/>
    <path class="s-ink" d="${p.edges.front}"/>
    <path class="s-ink" d="${p.edges.right}"/>
    ${socketEl(DOUBLE_LANES.back.socket)}
    ${socketEl(DOUBLE_LANES.next.socket)}
    <text class="t-face t-node" transform="${defaultIso.onFace.left(defaultIso.project(w / 2, d, h / 2))}">${label}</text>`;
}

const FLOOR_Z = -30;
const PITCH = 137.5;
const PLAT = { x: -55, y: -110, d: 220, r: 14 };
const platWidth = (n) => 82.5 + n * PITCH;
const NODE_H = NODE_SINGLE.h;
const OFF_ROW = { y: -96.25, z: 12 };

const SINGLE_CFG = {
  node: singleNodeMarkup,
  w: NODE_SINGLE.w,
  mid: NODE_SINGLE.split / 2,
  label: 'LINKED LIST',
  lanes: {
    ptr: {
      socket: SINGLE_SOCKET,
      landing: SINGLE_LANDING,
      stand: SINGLE_LANDING,
      nothing: { x: NODE_SINGLE.w + 34, y: SINGLE_SOCKET.y },
    },
  },
  lead: 0,
  view: [0, 0, 793, 426],
  origin: [160, 96],
};

const DOUBLE_CFG = {
  node: doubleNodeMarkup,
  w: NODE_DOUBLE.w,
  mid: NODE_DOUBLE.w / 2,
  label: 'DOUBLY LINKED LIST',
  lanes: { ptr: DOUBLE_LANES.next, bak: DOUBLE_LANES.back },
  lead: 41.25,
  view: [0, 0, 868, 426],
  origin: [197, 96],
};

const DROP = { ease: 'drop', dur: 540, land: 0.12 };
const POP = { from: { s: 0.3 }, ease: 'back', dur: 400 };
const GLIDE = { ease: 'inOut', dur: 720 };
const REWIRE = { ease: 'back', dur: 700, delay: 140 };
const HOP_DUR = 620;
const HOP_GAP = 300;
const SELF = 'self';

const joinCls = (...list) => list.filter(Boolean).join(' ');
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const nodeDepth = (x, y) => 300 + (x + y) / 4;

const pinOnNode = (actor, { x, y }) => [
  actor.props.x + x,
  actor.props.y + y,
  actor.props.z + NODE_H + actor.offset.dz,
];

function linkTip({ link, props }, getActor) {
  const owner = getActor(link.owner);
  const { lane } = link;
  const resolve = (end) =>
    end === SELF
      ? pinOnNode(owner, lane.socket)
      : end === null
        ? pinOnNode(owner, lane.nothing)
        : Array.isArray(end)
          ? end
          : pinOnNode(getActor(end), lane.landing);
  return lerp3(resolve(link.a), resolve(link.b), props.t);
}

function drawLink(_props, el, { iso, get }, actor) {
  if (!actor.link) return;
  drawIsoArrow(
    el,
    iso.project(...pinOnNode(get(actor.link.owner), actor.link.lane.socket)),
    iso.project(...linkTip(actor, get))
  );
}

export function createLinkedListScene(container, valuesById, { double = false } = {}) {
  const cfg = double ? DOUBLE_CFG : SINGLE_CFG;
  const laneEntries = Object.entries(cfg.lanes);
  const stage = createStage(container, {
    view: cfg.view,
    origin: cfg.origin,
    floor: FLOOR_Z,
    defs: SCENE_DEFS,
    label: double
      ? 'Isometric diagram of a doubly linked list: nodes joined by pointers'
      : 'Isometric diagram of a linked list: nodes joined by pointers',
  });

  const ids = Object.keys(valuesById);
  const nodePivot = centerPivot({ w: cfg.w, d: NODE_SINGLE.d });
  const totalPlatW = (n) => platWidth(n) + cfg.lead * 2;

  stage.add('platform', {
    depth: 0,
    props: { w: totalPlatW(3) },
    pivot: centerPivot({ w: totalPlatW(3), d: PLAT.d }),
    markup: slabShellMarkup({ label: cfg.label }),
    shape: (props, el) => updateSlabShell(el, { w: props.w, d: PLAT.d, h: 30, r: PLAT.r }),
  });

  for (const id of ids) {
    stage.add(id, {
      className: 'block node',
      depth: 300,
      pivot: nodePivot,
      markup: cfg.node(valuesById[id]),
    });
    for (const [laneName, laneSpec] of laneEntries) {
      const ptr = stage.add(`${laneName}-${id}`, {
        className: 'ptr',
        depth: 600,
        props: { t: 0 },
        draw: drawLink,
        tracks: [id],
        markup: '<path class="ptr__line"/><path class="ptr__head"/>',
      });
      ptr.link = { owner: id, a: SELF, b: null, lane: laneSpec };
    }
  }

  stage.add('null', {
    className: 'tag tag--quiet',
    depth: 590,
    markup: tagMarkup({ lines: ['null'], dx: 3, dy: -13.5, w: 42, lead: false }),
  });
  stage.add('head', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: ['head'], ...(double ? { dx: -58, dy: -80 } : { dx: -84, dy: -56 }), w: 52 }),
  });

  if (double) {
    stage.add('null-back', {
      className: 'tag tag--quiet',
      depth: 590,
      markup: tagMarkup({ lines: ['null'], dx: -45, dy: -13.5, w: 42, lead: false }),
    });
    stage.add('tail', {
      className: 'tag',
      depth: 900,
      markup: tagMarkup({ lines: ['tail'], dx: 32, dy: -62, w: 46 }),
    });
  }

  stage.add('cur', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: ['cur'], dx: -27, dy: 17, w: 54 }),
    setText: setTagText,
  });
  stage.add('prev', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: ['prev'], dx: -24, dy: 17, w: 48 }),
  });
  stage.add('runner', {
    className: 'runner',
    depth: 700,
    markup: '<circle r="6.500"/>',
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const whereIs = (id) => (isVisible(id) ? (stage.get(id).props.y < -40 ? 'off' : 'row') : 'nowhere');
  let prevTail = null;

  function buildTransition(
    { row, off = {}, next = {}, back = {}, head = null, tail = null, prev = null, walk = null, dead = [], fresh = [], freshBack = [] },
    isIntro
  ) {
    const visibleIds = [...row, ...Object.keys(off)];
    const inRow = (id) => row.includes(id);
    const placeOf = (id) =>
      inRow(id) ? { x: row.indexOf(id) * PITCH, y: 0, z: 0, g: 0 } : { x: off[id], y: OFF_ROW.y, z: OFF_ROW.z, g: 0 };

    const pinAt = (id, { x, y }) => [placeOf(id).x + x, placeOf(id).y + y, placeOf(id).z + NODE_H];
    const socketAt = (id, lane = cfg.lanes.ptr) => pinAt(id, lane.socket);
    const landAt = (id, lane = cfg.lanes.ptr) => pinAt(id, lane.landing);
    const nothingAt = (id, lane = cfg.lanes.ptr) => pinAt(id, lane.nothing);
    const underNode = (id) => ({ x: placeOf(id).x + cfg.mid, y: placeOf(id).y + NODE_SINGLE.d, z: placeOf(id).z });
    const spotAt = (id, at) => ({ x: placeOf(id).x, y: placeOf(id).y, z: 0, w: cfg.w, d: NODE_SINGLE.d, depth: 1, at });

    const targets = {};
    const fxMap = {};
    const addFx = (id, fx) => (fxMap[id] ??= []).push(fx);
    const spots = [];
    let maxEnd = 0;
    const trackEnd = (t) => ((maxEnd = Math.max(maxEnd, t)), t);

    const chain = [];
    for (let cur = head; cur && visibleIds.includes(cur) && !chain.includes(cur); cur = next[cur]) chain.push(cur);

    const prevPlace = Object.fromEntries(ids.map((id) => [id, whereIs(id)]));
    const enteringRow = row.filter((id) => prevPlace[id] === 'nowhere');
    const movingToRow = row.filter((id) => prevPlace[id] === 'off');
    const movingOff = Object.keys(off).filter((id) => prevPlace[id] === 'row');
    const shiftingRow = row.filter((id) => prevPlace[id] === 'row' && Math.abs(stage.get(id).props.x - placeOf(id).x) > 1);
    const existingRow = row.filter((id) => prevPlace[id] === 'row');

    const needsRedeal =
      existingRow.some((a, i) => existingRow.slice(i + 1).some((b) => stage.get(a).props.x > stage.get(b).props.x)) ||
      (movingToRow.length > 0 && movingOff.length > 0);

    const redealFrames = (id, dest, delay) => [
      { o: 0, s: 0.5, ease: 'in', dur: 220, cls: stage.get(id).cls },
      { ...dest, enter: { z: 150 }, ...DROP, delay: Math.max(0, delay - 220) },
    ];
    const xMoved = (id) => Math.abs(stage.get(id).props.x - placeOf(id).x) > 1;
    const hopArc = (id, baseArc) => (xMoved(id) ? 96 : baseArc);

    const introDelay = isIntro ? 660 : 0;
    const enterEnd = enteringRow.length ? introDelay + (enteringRow.length - 1) * 170 + DROP.dur : 0;

    const landSquash = {};
    let rewired = false;
    let ptrMax = 0;

    for (const [laneName, laneSpec] of laneEntries) {
      const isFwd = laneName === 'ptr';
      const map = isFwd ? next : back;
      const freshList = isFwd ? fresh : freshBack;

      for (const id of ids) {
        const ptrId = `${laneName}-${id}`;
        const actor = stage.get(ptrId);
        const dest = visibleIds.includes(id) ? map[id] : undefined;
        const shown = isVisible(ptrId);
        const cls = dead.includes(id) ? 'is-out' : freshList.includes(id) ? 'is-fresh' : '';

        if (dest === undefined) {
          if (shown) {
            actor.link = { ...actor.link, a: SELF };
            targets[ptrId] = { t: 0, o: 0, ease: 'in', dur: 340, cls: actor.cls };
          }
          continue;
        }

        if (shown) {
          if (actor.link.b === dest) {
            targets[ptrId] = { t: 1, dur: 0, cls };
          } else {
            actor.link = { owner: id, a: linkTip(actor, stage.get), b: dest, lane: laneSpec };
            actor.props.t = 0;
            targets[ptrId] = { t: 1, ...REWIRE, cls };
            rewired = true;
            if (dest) landSquash[dest] = REWIRE.delay + REWIRE.dur - 80;
          }
        } else {
          const idx = chain.indexOf(id);
          const order = idx < 0 ? chain.length : isFwd ? idx : chain.length * 2 - 1 - idx;
          const delay = enterEnd ? enterEnd + 90 + order * 260 : 180;
          actor.link = { owner: id, a: SELF, b: dest, lane: laneSpec };
          targets[ptrId] = { t: 1, from: { t: 0 }, ease: 'out', dur: 480, delay, cls };
          ptrMax = Math.max(ptrMax, delay + 480);
          if (dest) landSquash[dest] = delay + 480;
        }
        actor.tracks = [id, dest].filter(Boolean);
      }
    }

    trackEnd(ptrMax);
    const rewireEnd = rewired ? trackEnd(REWIRE.delay + REWIRE.dur) + 60 : 0;
    const vacateDelay = rewired ? 480 : 0;
    const shiftDelay = movingOff.length ? vacateDelay + 520 : rewireEnd;
    const enterDelay = shiftDelay + (shiftingRow.length ? 260 : 0);
    const platGrowing = isVisible('platform') && totalPlatW(row.length) > stage.get('platform').props.w + 1;

    targets.platform = {
      x: PLAT.x - cfg.lead,
      y: PLAT.y,
      z: FLOOR_Z,
      g: FLOOR_Z,
      w: totalPlatW(row.length),
      ...(isVisible('platform')
        ? { ...GLIDE, delay: shiftDelay }
        : { enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 }),
    };

    for (const id of visibleIds) {
      const pos = placeOf(id);
      const base = {
        ...pos,
        depth: nodeDepth(pos.x, pos.y),
        cls: joinCls(dead.includes(id) && 'is-out'),
        bob: inRow(id) ? 0 : 2.6,
      };

      if (enteringRow.includes(id)) {
        const afterShift = movingOff.length
          ? vacateDelay + 820
          : shiftingRow.length
            ? shiftDelay + GLIDE.dur - 160
            : platGrowing
              ? shiftDelay + GLIDE.dur - 220
              : 0;
        const delay = Math.max(introDelay, afterShift) + enteringRow.indexOf(id) * 170;
        targets[id] = { ...base, enter: { z: 150 }, ...DROP, delay };
        trackEnd(delay + DROP.dur);
      } else if (prevPlace[id] === 'nowhere') {
        targets[id] = { ...base, enter: { z: 130 }, ease: 'out', dur: 860, delay: introDelay };
        trackEnd(introDelay + 860);
      } else if (movingToRow.includes(id)) {
        const delay = enterDelay + movingToRow.indexOf(id) * 140 + (xMoved(id) && shiftingRow.length ? GLIDE.dur - 320 : 0);
        targets[id] = needsRedeal
          ? redealFrames(id, base, delay + 240)
          : { ...base, ease: 'inOut', dur: 760, arc: hopArc(id, 30), delay, land: 0.13 };
        spots.push(spotAt(id, trackEnd(delay + 760)));
        delete landSquash[id];
      } else if (movingOff.includes(id)) {
        targets[id] = needsRedeal
          ? redealFrames(id, base, vacateDelay + 460)
          : { ...base, ease: 'inOut', dur: 820, arc: hopArc(id, 34), delay: vacateDelay };
        trackEnd(vacateDelay + 820);
        for (const [laneName] of laneEntries) {
          const ptrId = `${laneName}-${id}`;
          if (targets[ptrId]) targets[ptrId] = { ...targets[ptrId], delay: vacateDelay };
        }
      } else if (shiftingRow.includes(id) && needsRedeal) {
        targets[id] = redealFrames(id, base, shiftDelay + 460);
        trackEnd(shiftDelay + 460 + DROP.dur);
      } else if (shiftingRow.includes(id)) {
        targets[id] = { ...base, ...GLIDE, delay: shiftDelay };
        trackEnd(shiftDelay + GLIDE.dur);
      } else {
        targets[id] = { ...base, dur: 420 };
      }
    }

    if (!isIntro) {
      for (const [id, at] of Object.entries(landSquash)) {
        if (inRow(id) && prevPlace[id] === 'row') {
          addFx(id, { type: 'squash', at, amp: 0.07 });
          spots.push({ ...spotAt(id, at + 20), x: stage.get(id).props.x });
        }
      }
    }

    for (const id of ids) {
      if (visibleIds.includes(id) || !isVisible(id)) continue;
      const actor = stage.get(id);
      targets[id] = { z: actor.props.z + 96, o: 0, s: 0.86, ease: 'in', dur: 780, cls: actor.cls };
    }

    const lastNode = chain[chain.length - 1];
    if (head) {
      targets.head = {
        x: placeOf(head).x + 7,
        y: placeOf(head).y + 9,
        z: NODE_H,
        ...POP,
        delay: isIntro ? introDelay + DROP.dur + 40 : 0,
      };
    }

    if (lastNode && next[lastNode] === null) {
      const [nx, ny, nz] = nothingAt(lastNode);
      targets.null = {
        x: nx,
        y: ny,
        z: nz,
        ...(isVisible('null') && shiftingRow.includes(lastNode)
          ? { ...GLIDE, delay: shiftDelay }
          : { ...POP, delay: ptrMax ? ptrMax - 120 : 0 }),
      };
    }

    if (double && head && back[head] === null) {
      const [nx, ny, nz] = nothingAt(head, cfg.lanes.bak);
      targets['null-back'] = {
        x: nx,
        y: ny,
        z: nz,
        ...(isVisible('null-back') && shiftingRow.includes(head)
          ? { ...GLIDE, delay: shiftDelay }
          : { ...POP, delay: ptrMax ? ptrMax - 120 : 0 }),
      };
    }

    if (double && tail) {
      const tailPos = { x: placeOf(tail).x + cfg.w - 7, y: placeOf(tail).y + 9, z: NODE_H };
      targets.tail = isVisible('tail')
        ? prevTail === tail
          ? { ...tailPos, ...GLIDE, delay: shiftDelay }
          : { ...tailPos, ease: 'inOut', dur: 520, delay: Math.max(0, maxEnd - 260) }
        : { ...tailPos, ...POP, delay: isIntro ? introDelay + DROP.dur + 200 : 0 };
    }
    prevTail = tail;

    if (prev) {
      targets.prev = {
        ...underNode(prev),
        ...(isVisible('prev') ? { ease: 'inOut', dur: 520 } : POP),
        delay: isIntro ? trackEnd(ptrMax + 100) : 0,
      };
    }

    if (walk) {
      const walkStart = isIntro ? trackEnd(ptrMax + 200) : 220;
      const [laneName, laneSpec] =
        double && walk.length > 1 && row.indexOf(walk[1]) < row.indexOf(walk[0])
          ? ['bak', cfg.lanes.bak]
          : ['ptr', cfg.lanes.ptr];

      const standAt = (id) => {
        const [rx, ry, rz] = pinAt(id, laneSpec.stand);
        return { x: rx, y: ry, z: rz };
      };

      targets.cur = walk.map((id, idx) =>
        idx === 0
          ? { ...underNode(id), text: 'cur', ...(isVisible('cur') ? { ease: 'inOut', dur: POP.dur } : POP), delay: walkStart }
          : { ...underNode(id), text: `${idx} hop${idx > 1 ? 's' : ''}`, ease: 'inOut', dur: HOP_DUR, delay: HOP_GAP }
      );

      targets.runner = walk.map((id, idx) =>
        idx === 0
          ? { ...standAt(id), ...(isVisible('runner') ? { ease: 'inOut', dur: POP.dur } : POP), delay: walkStart }
          : { ...standAt(id), path: [socketAt(walk[idx - 1], laneSpec)], ease: 'inOut', dur: HOP_DUR, delay: HOP_GAP }
      );

      walk.forEach((id, idx) => {
        const hitAt = walkStart + POP.dur + idx * 920;
        addFx(id, { type: 'squash', at: hitAt - 70, amp: 0.075 });
        spots.push(spotAt(id, hitAt - 60));
        const ptrId = `${laneName}-${id}`;
        const ptrSpec = targets[ptrId];
        if (idx < walk.length - 1 && ptrSpec) {
          targets[ptrId] = [
            ptrSpec,
            { cls: 'is-walked', delay: Math.max(0, hitAt + HOP_GAP - (ptrSpec.delay ?? 0) - (ptrSpec.dur ?? 0)) },
          ];
        }
        trackEnd(hitAt);
      });
    }

    for (const [id, list] of Object.entries(fxMap)) {
      const spec = targets[id];
      if (!spec) continue;
      if (Array.isArray(spec)) spec[0] = { ...spec[0], fx: list };
      else targets[id] = { ...spec, fx: list };
    }

    const flows = [];
    if (!walk && chain.length) {
      const route = [landAt(chain[0])];
      chain.forEach((id, idx) => {
        route.push(socketAt(id));
        route.push(idx < chain.length - 1 ? landAt(chain[idx + 1]) : next[id] === null ? nothingAt(id) : socketAt(id));
      });
      flows.push({ route, rate: 0.62, speed: 135 });
    }

    if (double && tail && !walk) {
      const bakLane = cfg.lanes.bak;
      const route = [pinAt(tail, bakLane.stand)];
      const seen = [];
      for (let cur = tail; cur && visibleIds.includes(cur) && !seen.includes(cur) && back[cur] !== undefined; cur = back[cur]) {
        seen.push(cur);
        route.push(socketAt(cur, bakLane), back[cur] === null ? nothingAt(cur, bakLane) : landAt(cur, bakLane));
      }
      if (route.length > 1) flows.push({ route, rate: 0.62, speed: 135 });
    }

    return { targets, spots, flows, settled: maxEnd };
  }

  return {
    show(state, { animate = true, intro = false } = {}) {
      const { targets, spots, flows, settled } = buildTransition(state, intro);
      stage.set(targets, { animate });
      if (animate) {
        spots.forEach(stage.spot);
        if (flows.length) stage.flow(flows, { after: settled + 260 });
      }
    },
    destroy: stage.destroy,
  };
}

export function createMemoryCard(ctrl) {
  const el = document.createElement('section');
  el.className = 'card memory';

  function update(idx) {
    const { head, rows } = ctrl.lesson.steps[idx].memory;
    const rowsHtml = rows
      .map((r) => {
        const nextCell = r.next === null ? '<span class="memory__null">null</span>' : r.next;
        return `
        <tr class="${r.mark ? `is-${r.mark}` : ''}">
          <td>${r.addr}</td>
          <td class="memory__value">${r.value}</td>
          <td class="memory__next">${nextCell}</td>
          <td class="memory__order">${r.order ?? '–'}</td>
        </tr>`;
      })
      .join('');

    el.innerHTML = `
      <header class="memory__head">
        ${icon('chip', 'memory__icon')}
        <h2 class="card__title">In memory</h2>
        <span class="memory__start">head <b>${head}</b></span>
      </header>
      <table>
        <thead><tr><th>Address</th><th>Value</th><th>Next</th><th>Place in list</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>`;
  }

  return { el, update };
}

function sequenceKeyframes(frames) {
  let cursor = 0;
  return frames.map(({ at, ...rest }) => {
    const delay = Math.max(0, at - cursor);
    cursor = Math.max(at, cursor) + rest.dur;
    return { ...rest, delay };
  });
}

function drawWire({ t }, el, { iso }, actor) {
  const [lineEl, headEl] = el.children;
  const pts = (actor.route ?? []).map((p) => iso.project(...p));
  if (pts.length < 2 || t <= 0.001) {
    lineEl.setAttribute('d', '');
    headEl.setAttribute('d', '');
    return;
  }
  const segLens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let rem = segLens.reduce((a, b) => a + b, 0) * Math.min(1, t);
  const drawn = [pts[0]];
  let lastFrom = pts[0];

  for (let i = 0; i < segLens.length && rem > 0; i++) {
    const frac = Math.min(1, rem / segLens[i]);
    lastFrom = pts[i];
    drawn.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * frac, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * frac]);
    rem -= segLens[i];
  }
  const tip = drawn[drawn.length - 1];
  drawIsoArrow(el, lastFrom, tip);
  const prefix = drawn
    .slice(0, -1)
    .map(([x, y], i) => `${i ? 'L' : 'M'}${round2(x)} ${round2(y)}`)
    .join('');
  lineEl.setAttribute('d', prefix + (lineEl.getAttribute('d') || '').replace(/^M/, drawn.length > 2 ? 'L' : 'M'));
}

export function createPointerListScene(container, { labels, pitch = 137.5, lead = 55, cursors = {} }) {
  const ids = Object.keys(labels);
  const count = ids.length;
  const platW = (count - 1) * pitch + NODE_SINGLE.w + 85 + lead;
  const platD = 220;
  const loopY = -34;
  const stepDur = 460;
  const stepGap = 240;
  const slowCycle = 1400;

  const stage = createStage(container, {
    view: [0, 0, round2((platW + platD) * 0.9063 + 70), 426],
    origin: [round2((platD / 2 + lead) * 0.9063 + 24), 96],
    floor: FLOOR_Z,
    defs: SCENE_DEFS,
    label: 'Isometric diagram of a linked list: a row of nodes joined by pointers, with cursors standing on some of them',
  });

  const pivot = centerPivot(NODE_SINGLE);
  const idxOf = (id) => ids.indexOf(id);
  const xOf = (idx) => idx * pitch;

  stage.add('platform', {
    depth: 0,
    pivot: centerPivot({ w: platW, d: platD }),
    markup: slabMarkup({ w: platW, d: platD, h: 30, r: 14, label: 'LINKED LIST' }),
  });

  ids.forEach((id) => {
    stage.add(id, {
      className: 'block node',
      depth: 300,
      pivot,
      markup: singleNodeMarkup(labels[id]),
    });
    stage.add(`ptr-${id}`, {
      className: 'ptr',
      depth: 600,
      props: { x1: 0, y1: 0, z1: 0, x2: 0, y2: 0, z2: 0 },
      draw: (_p, el, { iso }) =>
        drawIsoArrow(el, iso.project(_p.x1, _p.y1, _p.z1), iso.project(_p.x2, _p.y2, _p.z2)),
      markup: '<path class="ptr__line"/><path class="ptr__head"/>',
    });
  });

  stage.add('wire', {
    className: 'ptr',
    depth: 601,
    props: { t: 0 },
    draw: drawWire,
    markup: '<path class="ptr__line"/><path class="ptr__head"/>',
  });
  stage.add('null-after', {
    className: 'tag tag--quiet',
    depth: 590,
    markup: tagMarkup({ lines: ['null'], dx: 3, dy: -13.5, w: 42, lead: false }),
  });
  stage.add('null-before', {
    className: 'tag tag--quiet',
    depth: 590,
    markup: tagMarkup({ lines: ['null'], dx: -45, dy: -13.5, w: 42, lead: false }),
  });
  stage.add('head', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: ['head'], dx: -40, dy: -70, w: 52 }),
  });
  stage.add('say', {
    className: 'tag tag--coral',
    depth: 905,
    markup: tagMarkup({ lines: [''], dx: -30, dy: -74, w: 120 }),
    setText: setTagText,
  });

  for (const [name, { level = 0, tone = '', runner }] of Object.entries(cursors)) {
    const w = name.length * 7.4 + 22;
    stage.add(`cur-${name}`, {
      className: `tag ${tone}`.trim(),
      depth: 910 + level,
      markup: tagMarkup({ lines: [name], dx: -w / 2, dy: 17 + level * 32, w }),
    });
    if (runner !== undefined) {
      stage.add(`run-${name}`, {
        className: `runner ${runner}`.trim(),
        depth: 700 + level,
        markup: '<circle r="6.500"/>',
      });
    }
  }

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const nodePlace = (idx) => ({ x: xOf(idx), y: 0, z: 0, g: 0, depth: 300 + xOf(idx) / 4 });
  const socketAt = (idx) => [xOf(idx) + SINGLE_SOCKET.x, SINGLE_SOCKET.y, NODE_H];
  const landAt = (idx) => [xOf(idx) + SINGLE_LANDING.x, SINGLE_LANDING.y, NODE_H];
  const backLandAt = (idx) => [xOf(idx) + NODE_SINGLE.w - 2, SINGLE_SOCKET.y, NODE_H];
  const loopLandAt = (idx) => [xOf(idx) + SINGLE_LANDING.x, 8, NODE_H];
  const nothingAt = (idx) =>
    idx === 0 && count > 1 ? [xOf(0) - 34, SINGLE_SOCKET.y, NODE_H] : [xOf(idx) + NODE_SINGLE.w + 34, SINGLE_SOCKET.y, NODE_H];
  const loopRoute = (from, to) => [socketAt(from), [xOf(from) + SINGLE_SOCKET.x, loopY, NODE_H], [xOf(to) + SINGLE_LANDING.x, loopY, NODE_H], loopLandAt(to)];

  function linkShape(fromIdx, toId) {
    if (toId === null) {
      return { kind: 'straight', tip: nothingAt(fromIdx), none: fromIdx === 0 && count > 1 ? 'before' : 'after' };
    }
    const toIdx = idxOf(toId);
    if (toIdx === fromIdx + 1) return { kind: 'straight', tip: landAt(toIdx) };
    if (toIdx === fromIdx - 1) return { kind: 'straight', tip: backLandAt(toIdx) };
    return { kind: 'wire', route: loopRoute(fromIdx, toIdx) };
  }

  const toPt = ([x, y, z]) => ({ x2: x, y2: y, z2: z });
  const fromPt = ([x, y, z]) => ({ x1: x, y1: y, z1: z });
  const curPos = (id) => ({
    x: id === 'before' ? xOf(0) - 55 : id === 'after' ? xOf(count - 1) + NODE_SINGLE.w + 55 : xOf(idxOf(id)) + NODE_SINGLE.split / 2,
    y: NODE_SINGLE.d,
    z: 0,
  });
  const runPos = (id, level) => ({ x: xOf(idxOf(id)) + SINGLE_LANDING.x + 3, y: 17 + level * 18, z: NODE_H });
  const hopVia = (fromId, nextMap) => {
    const info = linkShape(idxOf(fromId), nextMap[fromId]);
    return info.kind === 'wire' ? info.route.slice(0, 3) : [socketAt(idxOf(fromId))];
  };

  let prevCursors = {};

  function buildTransition(state, isIntro) {
    const { next = {}, head = null, cursors: curMap = {}, hops = {}, fresh = [], found = null, say = null } = state;
    const introDelay = isIntro ? 660 : 0;
    const targets = {
      platform: { x: -lead, y: -110, z: FLOOR_Z, g: FLOOR_Z, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 },
    };

    const fxMap = {};
    const spots = [];
    const entering = !isVisible(ids[0]);
    const enterEnd = entering ? introDelay + (count - 1) * 150 + DROP.dur : 0;
    let ptrMax = enterEnd;
    let rewireEnd = 0;
    let wireSpec = null;
    const nullSides = new Set();
    const wireShown = isVisible('wire');

    ids.forEach((id, idx) => {
      const ptrId = `ptr-${id}`;
      const actor = stage.get(ptrId);
      const dest = next[id];
      const shape = dest === undefined ? null : linkShape(idx, dest);
      const cls = fresh.includes(id) ? 'is-fresh' : '';

      if (shape?.none) nullSides.add(shape.none);
      if (shape?.kind === 'wire') wireSpec = { hop: shape, cls };
      if (shape?.kind !== 'straight') {
        if (isVisible(ptrId)) {
          targets[ptrId] = { ...fromPt(socketAt(idx)), ...toPt(socketAt(idx)), o: 0, ease: 'in', dur: 300, cls: actor.cls };
        }
        return;
      }

      const pts = { ...fromPt(socketAt(idx)), ...toPt(shape.tip) };
      if (isVisible(ptrId)) {
        if (Math.abs(actor.props.x2 - pts.x2) > 1 || Math.abs(actor.props.y2 - pts.y2) > 1) {
          targets[ptrId] = { ...pts, ...REWIRE, cls };
          rewireEnd = REWIRE.delay + REWIRE.dur;
        } else {
          targets[ptrId] = { ...pts, dur: 0, cls };
        }
      } else {
        const delay = entering ? enterEnd + 90 + idx * 220 : wireShown ? 460 : 160;
        targets[ptrId] = { ...pts, from: toPt(socketAt(idx)), ease: 'out', dur: 480, delay, cls };
        ptrMax = Math.max(ptrMax, delay + 480);
      }
    });

    const wireActor = stage.get('wire');
    if (wireSpec) {
      wireActor.route = wireSpec.hop.route;
      targets.wire = wireShown
        ? { t: 1, dur: 0, cls: wireSpec.cls }
        : { t: 1, from: { t: 0 }, ease: 'inOut', dur: 1000, delay: Math.max(ptrMax + 120, 380), cls: wireSpec.cls };
      if (!wireShown) ptrMax = Math.max(ptrMax, 380) + 1120;
    } else if (wireShown) {
      targets.wire = { t: 0, o: 0, ease: 'in', dur: 420, cls: wireActor.cls };
    }

    const readyAt = Math.max(ptrMax, rewireEnd);
    ids.forEach((id, idx) => {
      const dest = { ...nodePlace(idx), cls: found === id ? 'is-found' : '' };
      targets[id] = entering ? { ...dest, enter: { z: 150 }, ...DROP, delay: introDelay + idx * 150 } : { ...dest, dur: 300 };
    });

    let curMax = readyAt;
    const hopHits = [];

    for (const [name, { level = 0, pace = 1, runner }] of Object.entries(cursors)) {
      const dest = curMap[name];
      if (dest === undefined) continue;
      if (dest === 'before' || dest === 'after') nullSides.add(dest);

      const curId = `cur-${name}`;
      const runId = `run-${name}`;
      const hopList = hops[name];

      if (hopList && hopList.length > 1 && isVisible(curId) && prevCursors[name] === hopList[0]) {
        const cycle = pace === 1 ? slowCycle : 700;
        const times = hopList.slice(1).map((_, i) => 200 + i * cycle + stepGap);
        targets[curId] = sequenceKeyframes(
          hopList.slice(1).map((id, i) => ({ at: times[i], ...curPos(id), ease: 'inOut', dur: stepDur }))
        );
        if (runner !== undefined) {
          targets[runId] = sequenceKeyframes(
            hopList.slice(1).map((id, i) => ({
              at: times[i],
              ...runPos(id, level),
              path: hopVia(hopList[i], next),
              ease: 'inOut',
              dur: stepDur,
            }))
          );
        }
        hopList.slice(1).forEach((id, i) => hopHits.push({ id, at: times[i] + stepDur }));
        curMax = Math.max(curMax, times[times.length - 1] + stepDur);
      } else {
        const anim = isVisible(curId) ? { ease: 'inOut', dur: 520, delay: rewireEnd } : { ...POP, delay: readyAt + 80 };
        targets[curId] = { ...curPos(dest), ...anim };
        if (runner !== undefined && dest !== 'before' && dest !== 'after') {
          targets[runId] = { ...runPos(dest, level), ...anim };
        }
        curMax = Math.max(curMax, (anim.delay ?? 0) + anim.dur);
      }
    }

    prevCursors = { ...curMap };
    if (found && !entering) targets[found] = { ...targets[found], delay: Math.max(0, curMax - 120) };

    for (const { id, at } of hopHits) {
      (fxMap[id] ??= []).push({ type: 'squash', at: at - 70, amp: 0.07 });
      spots.push({ x: xOf(idxOf(id)), y: 0, z: 0, w: NODE_SINGLE.w, d: NODE_SINGLE.d, depth: 1, at: at - 60 });
    }
    for (const [id, fx] of Object.entries(fxMap)) targets[id] = { ...targets[id], fx };

    if (nullSides.has('after')) {
      const [nx, ny, nz] = nothingAt(count - 1);
      targets['null-after'] = { x: nx, y: ny, z: nz, ...POP, delay: entering ? ptrMax - 120 : 0 };
    }
    if (nullSides.has('before')) {
      const [nx, ny, nz] = nothingAt(0);
      targets['null-before'] = { x: nx, y: ny, z: nz, ...POP, delay: entering ? ptrMax - 120 : 0 };
    }
    if (head) {
      const headPos = { x: xOf(idxOf(head)) + 7, y: 9, z: NODE_H };
      targets.head = isVisible('head')
        ? { ...headPos, ease: 'inOut', dur: 760, delay: rewireEnd ? rewireEnd + 60 : 0 }
        : { ...headPos, ...POP, delay: entering ? introDelay + DROP.dur + 40 : 0 };
      if (isVisible('head') && Math.abs(stage.get('head').props.x - headPos.x) > 1) {
        curMax = Math.max(curMax, rewireEnd + 820);
      }
    }

    if (say) {
      const sayTarget = {
        x: xOf(idxOf(say.at)) + NODE_SINGLE.w / 2,
        y: NODE_SINGLE.d / 2,
        z: NODE_H,
        text: say.text,
        ...POP,
        delay: curMax + 80,
      };
      targets.say = isVisible('say')
        ? [{ o: 0, s: 0.3, ease: 'in', dur: 150 }, { ...sayTarget, delay: Math.max(0, sayTarget.delay - 150) }]
        : sayTarget;
    }

    const flows = [];
    if (state.flow && head) {
      const visited = [];
      const segments = [];
      let cur = head;
      while (cur && !visited.includes(cur) && next[cur] !== undefined) {
        const info = linkShape(idxOf(cur), next[cur]);
        visited.push(cur);
        segments.push(info.kind === 'wire' ? info.route : [socketAt(idxOf(cur)), info.tip]);
        cur = next[cur];
      }
      const loopStart = cur ? visited.indexOf(cur) : -1;
      const headSegs = segments.slice(0, loopStart < 0 ? segments.length : loopStart).flat();
      if (headSegs.length) flows.push({ route: [landAt(idxOf(head)), ...headSegs], rate: 0.62, speed: 135 });
      if (loopStart >= 0) {
        flows.push({ route: [landAt(idxOf(cur)), ...segments.slice(loopStart).flat()], rate: 0.62, speed: 135 });
      }
    }

    return { targets, spots, flows, settled: curMax };
  }

  return {
    show(state, { animate = true, intro = false } = {}) {
      const { targets, spots, flows, settled } = buildTransition(state, intro);
      stage.set(targets, { animate });
      if (animate) {
        spots.forEach(stage.spot);
        if (flows.length) stage.flow(flows, { after: settled + 260 });
      }
    },
    destroy: stage.destroy,
  };
}

