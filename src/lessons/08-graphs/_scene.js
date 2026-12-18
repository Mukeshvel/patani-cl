import { SCENE_DEFS, defaultIso, round2 } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  POINTER_ARROW,
  blockMarkup,
  centerPivot,
  drawIsoArrow,
  setTagText,
  slabMarkup,
  tagMarkup,
} from '../../engine/shapes.js';

const NODE_SIZE = { w: 36, d: 36, h: 30 };
const NODE_HALF = NODE_SIZE.w / 2;
const GRID_STEP = 27.5;
const DROP_ANIM = { ease: 'drop', dur: 480, land: 0.12 };
const POP_ANIM = { from: { s: 0.3 }, ease: 'back', dur: 320 };
const STEP_DUR = 380;
const TOUR_GAP = 260;

const joinClasses = (...list) => list.filter(Boolean).join(' ');

function sequenceKeyframes(frames) {
  let cursor = 0;
  return frames.map(({ at, ...rest }) => {
    const delay = Math.max(0, at - cursor);
    cursor = Math.max(at, cursor) + rest.dur;
    return { ...rest, delay };
  });
}

export function createGraphScene(container, { nodes, edges, directed = false }) {
  const nodeIds = Object.keys(nodes);
  const posMap = Object.fromEntries(
    nodeIds.map((id) => [
      id,
      {
        x: ((nodes[id].at[1] + nodes[id].at[0]) / 2) * GRID_STEP,
        y: ((nodes[id].at[1] - nodes[id].at[0]) / 2) * GRID_STEP,
      },
    ])
  );

  const xs = nodeIds.map((id) => nodes[id].at[0] * GRID_STEP * 0.9063);
  const ys = nodeIds.map((id) => nodes[id].at[1] * GRID_STEP * 0.4226);
  const view = [0, 0, round2(Math.max(...xs) - Math.min(...xs) + 280), round2(Math.max(...ys) - Math.min(...ys) + 250)];
  const origin = [round2(140 - Math.min(...xs)), round2(150 - Math.min(...ys))];

  const stage = createStage(container, {
    view,
    origin,
    floor: 0,
    defs: SCENE_DEFS,
    label: directed
      ? `Isometric diagram of a graph: ${nodeIds.length} nodes standing on the floor, joined by arrows`
      : `Isometric diagram of a graph: ${nodeIds.length} nodes standing on the floor, joined by lines`,
    bare: true,
  });

  const pivot = centerPivot(NODE_SIZE);
  const nodeCenter = (id) => [posMap[id].x + NODE_HALF, posMap[id].y + NODE_HALF];

  const edgeList = edges.map(([a, b, weight]) => ({ key: `${a}-${b}`, a, b, weight }));
  const findEdge = (u, v) =>
    edgeList.find((e) => (e.a === u && e.b === v) || (!directed && e.a === v && e.b === u));

  for (const { key, a, b, weight } of edgeList) {
    const [ax, ay] = nodeCenter(a);
    const [bx, by] = nodeCenter(b);
    const dist = Math.hypot(bx - ax, by - ay);
    const trim = directed ? 1 - 31 / dist : 1;

    stage.add(`edge-${key}`, {
      className: 'ptr gedge',
      depth: 5,
      props: { t: 0 },
      markup: POINTER_ARROW.markup,
      draw({ t }, el, { iso }) {
        const frac = trim * t;
        const p0 = iso.project(ax, ay, 0);
        const p1 = iso.project(ax + (bx - ax) * frac, ay + (by - ay) * frac, 0);
        if (directed) return drawIsoArrow(el, p0, p1);
        el.firstElementChild.setAttribute(
          'd',
          t > 0.001 ? `M${round2(p0[0])} ${round2(p0[1])}L${round2(p1[0])} ${round2(p1[1])}` : ''
        );
      },
    });

    if (weight !== undefined) {
      stage.add(`weight-${key}`, {
        className: 'tag tag--quiet',
        depth: 850,
        markup: tagMarkup({ lines: [String(weight)], dx: -12, dy: -12, w: 24, lead: false }),
      });
    }
  }

  for (const id of nodeIds) {
    const label = nodes[id].label;
    stage.add(id, {
      className: 'block',
      depth: 100,
      pivot,
      markup: blockMarkup({
        ...NODE_SIZE,
        label,
        text: label.length > 1 ? 't-value t-value--s' : 't-value t-value--m',
      }),
    });
  }

  for (const id of nodeIds) {
    stage.add(`mark-${id}`, {
      className: 'tag',
      depth: 900,
      markup: tagMarkup({ lines: [''], dx: -15, dy: -36, w: 30, lead: false }),
      setText: setTagText,
    });
  }

  stage.add('runner', {
    className: 'runner',
    depth: 800,
    markup: '<circle r="6.500"/>',
  });
  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -76, dy: -78, w: 152 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const nodePlace = (id) => ({ ...posMap[id], z: 0, g: 0, depth: 100 + (posMap[id].x + posMap[id].y) / 4 });
  const nodeTop = (id) => ({ x: posMap[id].x + NODE_HALF, y: posMap[id].y + NODE_HALF, z: NODE_SIZE.h });
  let prevMarks = {};

  function buildTransition(
    {
      nodes: activeNodes = nodeIds,
      edges: activeEdges = edgeList.map((e) => e.key),
      lit = [],
      found = [],
      dim = [],
      marks = {},
      hot = [],
      cold = [],
      weights = true,
      tour = null,
      say = null,
    },
    isIntro
  ) {
    const baseDelay = isIntro ? 260 : 0;
    const targets = {};
    const spots = [];
    const entering = activeNodes.filter((id) => !isVisible(id));
    const nodeReadyAt = {};

    for (const id of nodeIds) {
      const actor = stage.get(id);
      if (!activeNodes.includes(id)) {
        if (isVisible(id)) {
          targets[id] = { z: actor.props.z + 60, o: 0, ease: 'in', dur: 380, cls: actor.cls };
        }
        continue;
      }
      const cls = joinClasses(found.includes(id) && 'is-found', lit.includes(id) && 'is-active', dim.includes(id) && 'is-out');
      if (isVisible(id)) {
        targets[id] = { ...nodePlace(id), cls, dur: 300 };
        nodeReadyAt[id] = 0;
      } else {
        const delay = baseDelay + 120 + entering.indexOf(id) * 130;
        targets[id] = { ...nodePlace(id), cls, enter: { z: 130 }, ...DROP_ANIM, delay };
        nodeReadyAt[id] = delay + DROP_ANIM.dur;
      }
    }

    let maxEnd = Math.max(baseDelay, ...Object.values(nodeReadyAt));
    let edgeIdx = 0;
    const edgeClass = (key) => joinClasses(hot.includes(key) && 'is-hot', cold.includes(key) && 'is-out');

    for (const { key, a, b, weight } of edgeList) {
      const edgeId = `edge-${key}`;
      const visibleEdge = activeEdges.includes(key) && activeNodes.includes(a) && activeNodes.includes(b);
      const [ax, ay] = nodeCenter(a);
      const [bx, by] = nodeCenter(b);
      const mid = { x: (ax + bx) / 2, y: (ay + by) / 2, z: 0 };

      if (!visibleEdge) {
        if (isVisible(edgeId)) {
          targets[edgeId] = { t: 0, o: 0, ease: 'in', dur: 300, cls: stage.get(edgeId).cls };
        }
        continue;
      }

      if (isVisible(edgeId)) {
        targets[edgeId] = { t: 1, dur: 0, cls: edgeClass(key) };
        if (weight !== undefined && weights) {
          targets[`weight-${key}`] = isVisible(`weight-${key}`)
            ? { ...mid, dur: 0 }
            : { ...mid, ...POP_ANIM, delay: 120 + edgeIdx++ * 90 };
        }
        continue;
      }

      const delay = Math.max(nodeReadyAt[a], nodeReadyAt[b]) + 80 + edgeIdx++ * (entering.length ? 70 : 220);
      targets[edgeId] = { t: 1, from: { t: 0 }, ease: 'out', dur: 420, delay, cls: edgeClass(key) };
      if (weight !== undefined && weights) {
        targets[`weight-${key}`] = { ...mid, ...POP_ANIM, delay: delay + 300 };
      }
      maxEnd = Math.max(maxEnd, delay + 420);
    }

    const firstHitAt = {};
    const edgeHitAt = {};
    let tourEnd = maxEnd;

    if (tour) {
      const frames = [];
      let clock = maxEnd + 300;
      let cur = null;

      tour.forEach(({ to, from }, idx) => {
        const src = from ?? cur;
        if (src === null || src === to) {
          if (cur !== null) frames.push({ at: clock, o: 0, s: 0.4, ease: 'in', dur: 160 });
          frames.push({ at: clock + (cur === null ? 0 : 180), ...nodeTop(to), ...POP_ANIM });
          clock += (cur === null ? 0 : 180) + POP_ANIM.dur;
        } else {
          if (src !== cur) {
            frames.push({ at: clock, o: 0, s: 0.4, ease: 'in', dur: 160 });
            frames.push({ at: clock + 180, ...nodeTop(src), ...POP_ANIM, dur: 220 });
            clock += 400;
          }
          const e = findEdge(src, to);
          if (e) edgeHitAt[e.key] ??= clock + 40;
          frames.push({ at: clock, ...nodeTop(to), ease: 'inOut', dur: STEP_DUR, arc: 12 });
          clock += STEP_DUR;
        }

        if (firstHitAt[to] === undefined) {
          firstHitAt[to] = clock;
          spots.push({ ...posMap[to], z: 0, w: NODE_SIZE.w, d: NODE_SIZE.d, depth: 4, at: clock - 40 });
        }
        cur = to;
        clock += idx === tour.length - 1 ? 0 : TOUR_GAP;
      });

      frames.push({ at: clock + 900, o: 0, s: 0.4, ease: 'in', dur: 240 });
      targets.runner = sequenceKeyframes(frames);
      tourEnd = clock + 200;

      for (const [id, at] of Object.entries(firstHitAt)) {
        if (!targets[id] || Array.isArray(targets[id])) continue;
        const prev = targets[id];
        targets[id] = [
          { ...prev, cls: joinClasses(dim.includes(id) && 'is-out'), fx: [{ type: 'squash', at: at - 60, amp: 0.07 }] },
          { cls: prev.cls, dur: 0, delay: Math.max(0, at - (prev.delay ?? 0) - prev.dur) },
        ];
      }

      for (const [key, at] of Object.entries(edgeHitAt)) {
        const prev = targets[`edge-${key}`];
        if (prev && hot.includes(key)) {
          targets[`edge-${key}`] = [
            { ...prev, cls: joinClasses(cold.includes(key) && 'is-out') },
            { cls: prev.cls, dur: 0, delay: Math.max(0, at - (prev.delay ?? 0) - prev.dur) },
          ];
        }
      }
    }

    const nextMarks = {};
    for (const id of activeNodes) {
      const text = marks[id];
      if (text === undefined) continue;
      nextMarks[id] = String(text);
      const markId = `mark-${id}`;
      const cls = found.includes(id) || lit.includes(id) ? 'tag--coral' : dim.includes(id) ? 'tag--quiet' : '';
      const markTarget = { ...nodeTop(id), text: String(text), cls };
      const ready = firstHitAt[id] ?? nodeReadyAt[id];

      if (isVisible(markId)) {
        targets[markId] =
          prevMarks[id] === String(text)
            ? firstHitAt[id]
              ? [{ ...markTarget, cls: stage.get(markId).cls, dur: 0 }, { cls, dur: 0, delay: firstHitAt[id] }]
              : { ...markTarget, dur: 0 }
            : [
                { o: 0, s: 0.3, ease: 'in', dur: 140, delay: Math.max(0, ready - 140), cls: stage.get(markId).cls },
                { ...markTarget, ...POP_ANIM, delay: 40 },
              ];
      } else {
        targets[markId] = { ...markTarget, ...POP_ANIM, delay: ready + 60 };
      }
    }
    prevMarks = nextMarks;

    if (say) {
      const sayTarget = { ...nodeTop(say.at), text: say.text, ...POP_ANIM, delay: Math.max(maxEnd, tourEnd) + 120 };
      targets.say = isVisible('say')
        ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...sayTarget, delay: Math.max(0, sayTarget.delay - 140) }]
        : sayTarget;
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

export function createGridScene(container, { rows, cols, across, down }) {
  const FLOOR_Z = -30;
  const CELL_CUBE = { w: 44, d: 44, h: 26 };
  const COL_STEP = 55;
  const ROW_STEP = 82.5;
  const PAD = 22;
  const INSET = (COL_STEP - CELL_CUBE.w) / 2;
  const CELL_DROP = { ease: 'drop', dur: 440, land: 0.12 };
  const CELL_POP = { from: { s: 0.3 }, ease: 'back', dur: 320 };

  const tableW = 44 + cols * COL_STEP;
  const tableD = 44 + (rows - 1) * ROW_STEP + COL_STEP;

  const stage = createStage(container, {
    view: [0, 0, Math.round((tableW + tableD) * 0.9063 + 250), Math.round((tableW + tableD) * 0.4226 + 220)],
    origin: [Math.round(tableD * 0.9063 + 170), 140],
    floor: FLOOR_Z,
    defs: SCENE_DEFS,
    label:
      rows > 1
        ? `Isometric diagram of a table with ${rows} rows and ${cols} columns, being filled in cell by cell`
        : `Isometric diagram of a table with one row and ${cols} columns, being filled in cell by cell`,
  });

  const pivot = centerPivot(CELL_CUBE);
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) cells.push({ key: `${r},${c}`, row: r, col: c });
  }

  const cellPos = ({ row, col }) => ({
    x: PAD + col * COL_STEP + INSET,
    y: PAD + row * ROW_STEP + INSET,
    z: 0,
    g: 0,
    depth: 20 + row * cols + col,
  });

  const topCells = cells
    .map(
      (c) =>
        `<path class="cell" d="${defaultIso.plate({ x: cellPos(c).x - 3, y: cellPos(c).y - 3, z: 30, w: CELL_CUBE.w + 6, d: CELL_CUBE.d + 6, r: 6 }).d}"/>`
    )
    .join('');

  const colLabels = across
    .map(
      (label, c) =>
        `<text class="t-face t-index" transform="${defaultIso.onFace.left(defaultIso.project(PAD + (c + 0.5) * COL_STEP, tableD, 15))}">${label}</text>`
    )
    .join('');

  stage.add('table', {
    depth: 0,
    pivot: centerPivot({ w: tableW, d: tableD }),
    markup: slabMarkup({ w: tableW, d: tableD, h: 30, r: 14, top: topCells, face: colLabels }),
  });

  down.forEach((label, r) => {
    const w = Math.max(30, label.length * 7.2 + 20);
    stage.add(`row-${r}`, {
      className: 'tag tag--quiet',
      depth: 880,
      markup: tagMarkup({ lines: [label], dx: -w - 22, dy: -13.5, w }),
    });
  });

  for (const { key } of cells) {
    stage.add(key, {
      className: 'block',
      depth: 20,
      pivot,
      markup: blockMarkup({ ...CELL_CUBE, label: '', text: 't-value t-value--s' }),
      setText: setTagText,
    });
  }

  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -76, dy: -70, w: 152 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;

  function buildTargets({ values = {}, lit = [], found = [], dim = [], say = null }, isIntro) {
    const baseDelay = isIntro ? 700 : 0;
    const targets = {
      table: {
        x: 0,
        y: 0,
        z: FLOOR_Z,
        g: FLOOR_Z,
        enter: { z: 150 },
        ease: 'drop',
        dur: 600,
        land: 0.04,
      },
    };

    down.forEach((_, r) => {
      targets[`row-${r}`] = { x: 0, y: PAD + r * ROW_STEP + COL_STEP / 2, z: 0, ...CELL_POP, delay: baseDelay + r * 90 };
    });

    const entering = cells.filter(({ key }) => values[key] !== undefined && !isVisible(key));
    const gap = isIntro || entering.length > 6 ? 70 : 260;
    let maxEnd = baseDelay;

    for (const cell of cells) {
      const { key } = cell;
      const actor = stage.get(key);
      if (values[key] === undefined) {
        if (isVisible(key)) {
          targets[key] = { z: actor.props.z + 50, o: 0, ease: 'in', dur: 300, cls: actor.cls };
        }
        continue;
      }

      const cls = found.includes(key) ? 'is-found' : lit.includes(key) ? 'is-active' : dim.includes(key) ? 'is-out' : '';
      const dest = { ...cellPos(cell), text: String(values[key]), cls };
      if (isVisible(key)) {
        targets[key] = { ...dest, dur: 300 };
        continue;
      }
      const delay = baseDelay + 160 + entering.indexOf(cell) * gap;
      targets[key] = { ...dest, enter: { z: 110 }, ...CELL_DROP, delay };
      maxEnd = Math.max(maxEnd, delay + CELL_DROP.dur);
    }

    if (say) {
      const [r, c] = say.at.split(',').map(Number);
      const pos = cellPos({ row: r, col: c });
      const sayTarget = {
        x: pos.x + CELL_CUBE.w / 2,
        y: pos.y + CELL_CUBE.d / 2,
        z: CELL_CUBE.h,
        text: say.text,
        ...CELL_POP,
        delay: maxEnd + 100,
      };
      targets.say = isVisible('say')
        ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...sayTarget, delay: Math.max(0, sayTarget.delay - 140) }]
        : sayTarget;
    }

    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}
