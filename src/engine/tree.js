import { SCENE_DEFS, round2 } from './iso.js';
import { createStage } from './stage.js';
import { blockMarkup, centerPivot, setTagText, tagMarkup } from './shapes.js';

const NODE_SIZE = { w: 36, d: 36, h: 30 };
const NODE_HALF = NODE_SIZE.w / 2;
const DROP_ANIM = { ease: 'drop', dur: 480, land: 0.12 };
const POP_ANIM = { from: { s: 0.3 }, ease: 'back', dur: 320 };
const GLIDE_ANIM = { ease: 'inOut', dur: 820 };
const WALK_STEP_MS = 340;
const GHOST_DELAY_MS = 420;

const joinClasses = (...list) => list.filter(Boolean).join(' ');

function sequenceKeyframes(frames) {
  let cursor = 0;
  return frames.map(({ at, ...rest }) => {
    const delay = Math.max(0, at - cursor);
    cursor = Math.max(at, cursor) + rest.dur;
    return { ...rest, delay };
  });
}

function drawBranch({ t }, el, { get, iso }, actor) {
  const [childProps, parentProps] = (actor.ends ?? []).map((id) => get(id)?.props);
  const pathEl = el.firstElementChild;
  if (!childProps || !parentProps || t <= 0.001) {
    pathEl.setAttribute('d', '');
    return;
  }
  const p0 = [parentProps.x + NODE_HALF, parentProps.y + NODE_HALF];
  const p1 = [
    p0[0] + (childProps.x + NODE_HALF - p0[0]) * t,
    p0[1] + (childProps.y + NODE_HALF - p0[1]) * t,
  ];
  const [sx, sy] = iso.project(p0[0], p0[1], 0);
  const [ex, ey] = iso.project(p1[0], p1[1], 0);
  pathEl.setAttribute('d', `M${round2(sx)} ${round2(sy)}L${round2(ex)} ${round2(ey)}`);
}

export function createTreeScene(container, { labels, spread, room = spread, waiting = false, headroom = null }) {
  const ids = Object.keys(labels);
  const totalSpread = room.reduce((sum, v) => sum + v, 0);
  const waitExtra = waiting ? room[0] * 0.4226 + 10 : 0;

  const stage = createStage(container, {
    view: [
      0,
      0,
      round2((totalSpread * 2 + NODE_SIZE.w) * 0.9063 + 200),
      round2((totalSpread + NODE_SIZE.w * 2) * 0.4226 + NODE_SIZE.h + 210 + waitExtra),
    ],
    origin: [round2(totalSpread * 0.9063 + 100 + NODE_HALF * 0.9), NODE_SIZE.h + 120 + waitExtra],
    floor: 0,
    defs: SCENE_DEFS,
    label: 'Isometric diagram of a tree: nodes standing on the floor, each joined by a branch to its parent',
    bare: true,
    room: headroom ? { above: headroom } : {},
  });

  const pivot = centerPivot(NODE_SIZE);
  for (const id of ids) {
    stage.add(id, {
      className: 'block',
      depth: 100,
      pivot,
      markup: blockMarkup({
        ...NODE_SIZE,
        label: labels[id],
        text: labels[id].length > 1 ? 't-value t-value--s' : 't-value t-value--m',
      }),
    });
  }

  for (const id of ids) {
    const edgeActor = stage.add(`edge-${id}`, {
      className: 'branch',
      depth: 5,
      props: { t: 0 },
      draw: drawBranch,
      markup: '<path/>',
    });
    edgeActor.ends = null;

    stage.add(`mark-${id}`, {
      className: 'tag tag--coral',
      depth: 900,
      markup: tagMarkup({ lines: [''], dx: -15, dy: -36, w: 30, lead: false }),
      setText: setTagText,
    });
  }

  for (let d = 0; d <= room.length; d++) {
    stage.add(`level-${d}`, {
      className: 'tag tag--quiet',
      depth: 890,
      markup: tagMarkup({ lines: [`depth ${d}`], dx: -92, dy: -13.5, w: 64 }),
    });
    stage.add(`level-${d}-r`, {
      className: 'tag tag--quiet',
      depth: 890,
      markup: tagMarkup({ lines: [`depth ${d}`], dx: 28, dy: -13.5, w: 64 }),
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
  let prevParents = {};
  let prevDepths = {};
  let prevMarks = {};

  function buildTransition(state, isIntro) {
    const {
      tree,
      spread: curSpread = spread,
      lit = [],
      found = [],
      dim = [],
      ends = [],
      marks = {},
      levels = false,
      walk = null,
      notes = [],
      ghost = null,
      tour = null,
      say = null,
    } = state;

    const baseDelay = isIntro ? 260 : 0;
    const targets = {};
    const spots = [];

    const pathPos = (path) => {
      if (path === '^') return { x: -curSpread[0] / 2, y: -curSpread[0] / 2 };
      let x = 0;
      let y = 0;
      [...path].forEach((ch, idx) => (ch === 'R' ? (x += curSpread[idx]) : (y += curSpread[idx])));
      return { x, y };
    };

    const nodePlace = (path) => {
      const p = pathPos(path);
      return { ...p, z: 0, g: 0, depth: 100 + (p.x + p.y) / 4 };
    };

    const nodeTop = (path, dz = 0) => {
      const p = pathPos(path);
      return { x: p.x + NODE_HALF, y: p.y + NODE_HALF, z: NODE_SIZE.h + dz };
    };

    const byPath = Object.fromEntries(Object.entries(tree).map(([id, p]) => [p, id]));
    const activeIds = ids.filter((id) => tree[id] !== undefined);
    const byOrder = (a, b) =>
      tree[a].length - tree[b].length ||
      pathPos(tree[a]).x - pathPos(tree[a]).y - (pathPos(tree[b]).x - pathPos(tree[b]).y);

    const enteringIds = activeIds.filter((id) => !isVisible(id)).sort(byOrder);
    const enterGap = isIntro || enteringIds.length > 2 ? 150 : 260;
    const walkOnlyExisting = walk !== null && walk.every(isVisible);
    const afterEnter =
      enteringIds.length && !walkOnlyExisting
        ? baseDelay + 260 + (enteringIds.length - 1) * enterGap + DROP_ANIM.dur
        : baseDelay;

    const walkEvents = [];
    let walkClock = afterEnter + 200;
    if (walk) {
      walk.forEach((id, idx) => {
        walkClock += idx ? 760 : 0;
        walkEvents.push({ id, at: walkClock + (idx ? 0 : POP_ANIM.dur), note: notes[idx] });
      });
    }
    const walkEnd = walk ? walkEvents[walkEvents.length - 1].at + (ghost ? 760 : 0) + 260 : 0;

    const nodeReadyAt = {};
    let maxNodeEnd = baseDelay;

    const moving = activeIds.filter(isVisible).map((id) => {
      const { x, y } = stage.get(id).props;
      const to = pathPos(tree[id]);
      const climbing = to.x + to.y < x + y - 1;
      const depthGain = tree[id].length - (prevDepths[id] ?? tree[id].length);
      return {
        id,
        from: { x, y },
        to,
        moves: Math.abs(x - to.x) > 1 || Math.abs(y - to.y) > 1,
        arc: climbing ? 48 : depthGain > 1 ? 92 : 0,
      };
    });

    const arcMap = Object.fromEntries(moving.map(({ id, arc }) => [id, arc]));
    const hasCollision = moving.some((a, idx) =>
      moving.slice(idx + 1).some((b) => {
        if (!a.moves && !b.moves) return false;
        for (let t = 0; t <= 1.001; t += 0.05) {
          const sample = (m) => ({
            x: m.from.x + (m.to.x - m.from.x) * (m.moves ? t : 0),
            y: m.from.y + (m.to.y - m.from.y) * (m.moves ? t : 0),
            z: m.moves ? 4 * t * (1 - t) * m.arc : 0,
          });
          const pa = sample(a);
          const pb = sample(b);
          if (Math.abs(pa.x - pb.x) < NODE_SIZE.w && Math.abs(pa.y - pb.y) < NODE_SIZE.d && Math.abs(pa.z - pb.z) < NODE_SIZE.h + 3) {
            return true;
          }
        }
        return false;
      })
    );

    let redealIdx = 0;
    for (const id of ids) {
      const actor = stage.get(id);
      if (tree[id] === undefined) {
        if (isVisible(id)) {
          targets[id] = { z: actor.props.z + 60, o: 0, ease: 'in', dur: 380, cls: actor.cls };
        }
        continue;
      }

      const dest = nodePlace(tree[id]);
      const cls = joinClasses(
        found.includes(id) && 'is-found',
        lit.includes(id) && 'is-active',
        dim.includes(id) && 'is-out',
        ends.includes(id) && 'is-covered'
      );

      if (!isVisible(id)) {
        const delay = (walkOnlyExisting ? walkEnd : baseDelay) + 260 + enteringIds.indexOf(id) * enterGap;
        targets[id] = { ...dest, cls, enter: { z: 130 }, ...DROP_ANIM, delay };
        nodeReadyAt[id] = delay + DROP_ANIM.dur;
      } else if (hasCollision && (Math.abs(actor.props.x - dest.x) > 1 || Math.abs(actor.props.y - dest.y) > 1)) {
        const delay = 260 + redealIdx++ * 100;
        targets[id] = [
          { o: 0, s: 0.5, ease: 'in', dur: 220, cls: actor.cls },
          { ...dest, cls, enter: { z: 130 }, ...DROP_ANIM, delay: delay - 220 },
        ];
        nodeReadyAt[id] = delay + DROP_ANIM.dur;
      } else if (Math.abs(actor.props.x - dest.x) > 1 || Math.abs(actor.props.y - dest.y) > 1) {
        targets[id] = { ...dest, cls, ...GLIDE_ANIM, arc: arcMap[id] ?? 0, delay: 160 };
        nodeReadyAt[id] = 160 + GLIDE_ANIM.dur;
      } else {
        targets[id] = { ...dest, cls, dur: 300 };
        nodeReadyAt[id] = 0;
      }
      maxNodeEnd = Math.max(maxNodeEnd, nodeReadyAt[id]);
    }

    const nextParents = {};
    const edgeFreezeAt = maxNodeEnd;
    let rewired = false;

    for (const id of ids) {
      const edgeId = `edge-${id}`;
      const actor = stage.get(edgeId);
      const parentId = tree[id] && tree[id] !== '^' ? byPath[tree[id].slice(0, -1)] : undefined;
      if (!parentId) {
        if (isVisible(edgeId)) targets[edgeId] = { t: 0, o: 0, ease: 'in', dur: 260 };
        continue;
      }
      nextParents[id] = parentId;
      const cls = dim.includes(id) ? 'is-out' : '';
      const growEdge = { t: 1, from: { t: 0 }, ease: 'out', dur: 360, cls };

      if (isVisible(edgeId)) {
        if (prevParents[id] === parentId) {
          targets[edgeId] = { t: 1, dur: 0, cls };
        } else {
          targets[edgeId] = [
            { t: 0, o: 0, ease: 'in', dur: 200 },
            { ...growEdge, data: { ends: [id, parentId] }, delay: Math.max(0, edgeFreezeAt - 260) },
          ];
          rewired = true;
        }
      } else {
        actor.ends = [id, parentId];
        targets[edgeId] = {
          ...growEdge,
          delay: Math.max(nodeReadyAt[parentId] ?? 0, isVisible(id) ? maxNodeEnd : nodeReadyAt[id] - 300),
        };
      }
      actor.tracks = [id, parentId];
    }

    prevParents = nextParents;
    prevDepths = Object.fromEntries(activeIds.map((id) => [id, tree[id].length]));
    if (rewired) maxNodeEnd = edgeFreezeAt + 320;

    const tourHits = {};
    let tourEnd = 0;

    if (tour) {
      const startAt = Math.max(maxNodeEnd, baseDelay) + 320;
      const rootId = byPath[''];
      const frames = [{ at: startAt, ...nodeTop(''), ...POP_ANIM }];
      let tClock = startAt + POP_ANIM.dur + 120;
      let count = 0;
      const visit = (id) => {
        tourHits[id] = { at: tClock, n: ++count };
      };
      const hopDur = Math.max(150, Math.min(360, 4400 / Math.max(1, (activeIds.length - 1) * (tour === 'level' ? 1 : 2))));
      const stepTo = (id, arc = 12) => {
        frames.push({ at: tClock + hopDur * 0.28, ...nodeTop(tree[id]), ease: 'inOut', dur: hopDur * 0.72, arc });
        tClock += hopDur;
      };

      if (tour === 'level') {
        [...activeIds].sort(byOrder).forEach((id, idx) => {
          if (idx) stepTo(id, 24);
          visit(id);
          tClock += 160;
        });
      } else {
        const traverse = (id) => {
          const left = byPath[`${tree[id]}L`];
          const right = byPath[`${tree[id]}R`];
          if (tour === 'pre') visit(id);
          if (left) {
            stepTo(left);
            traverse(left);
            stepTo(id);
          }
          if (tour === 'in') visit(id);
          if (right) {
            stepTo(right);
            traverse(right);
            stepTo(id);
          }
          if (tour === 'post') visit(id);
        };
        traverse(rootId);
      }

      frames.push({ at: tClock + 500, o: 0, s: 0.4, ease: 'in', dur: 240 });
      targets.runner = sequenceKeyframes(frames);
      tourEnd = tClock + 300;
    }

    if (walk) {
      const rFrames = walkEvents.map(({ id, at }, idx) =>
        idx
          ? { at: at - WALK_STEP_MS, ...nodeTop(tree[id]), ease: 'inOut', dur: WALK_STEP_MS, arc: 12 }
          : { at: at - POP_ANIM.dur, ...nodeTop(tree[id]), ...POP_ANIM }
      );
      const sFrames = walkEvents
        .filter((e) => e.note)
        .map(({ id, at, note }) => ({ at: at + 40, ...nodeTop(tree[id]), text: note }));

      let lastAt = walkEvents[walkEvents.length - 1].at;
      if (ghost) {
        const gTop = { x: pathPos(ghost).x + NODE_HALF, y: pathPos(ghost).y + NODE_HALF, z: 4 };
        rFrames.push({ at: lastAt + GHOST_DELAY_MS, ...gTop, ease: 'inOut', dur: WALK_STEP_MS, arc: 12 });
        lastAt += 760;
        spots.push({ ...pathPos(ghost), z: 0, w: NODE_SIZE.w, d: NODE_SIZE.d, depth: 4, at: lastAt - 40 });
        if (notes[walkEvents.length]) sFrames.push({ at: lastAt + 40, ...gTop, text: notes[walkEvents.length] });
      }
      rFrames.push({ at: lastAt + (!enteringIds.length || ghost ? 1500 : 300), o: 0, s: 0.4, ease: 'in', dur: 240 });
      targets.runner = sequenceKeyframes(rFrames);

      if (sFrames.length) {
        const saySeq = [];
        sFrames.forEach((f, idx) => {
          if (idx || isVisible('say')) {
            saySeq.push({ at: Math.max(0, f.at - 130), o: 0, s: 0.3, ease: 'in', dur: 130 });
          }
          saySeq.push({ ...f, ...POP_ANIM });
        });
        targets.say = sequenceKeyframes(saySeq);
      }

      for (const { id, at } of walkEvents) {
        const prev = targets[id];
        const preCls = joinClasses(dim.includes(id) && 'is-out', ends.includes(id) && 'is-covered');
        const postCls = joinClasses(found.includes(id) ? 'is-found' : 'is-active', ends.includes(id) && 'is-covered');
        targets[id] = [
          { ...prev, cls: preCls, fx: [{ type: 'squash', at: at - 60, amp: 0.07 }] },
          { cls: postCls, dur: 0, delay: Math.max(0, at - (prev.delay ?? 0) - (prev.dur ?? 300)) },
        ];
      }
    }

    const nextMarks = {};
    for (const id of activeIds) {
      const label = tourHits[id] ? String(tourHits[id].n) : marks[id];
      if (label === undefined) continue;
      nextMarks[id] = label;
      const markId = `mark-${id}`;
      const markTarget = { ...nodeTop(tree[id]), text: label };
      const at = tourHits[id] ? tourHits[id].at : Math.max(nodeReadyAt[id], walkEnd);

      if (tourHits[id]) {
        const prev = targets[id];
        targets[id] = [
          { ...prev, cls: joinClasses(dim.includes(id) && 'is-out'), fx: [{ type: 'hop', at: at - 40, amp: 7, dur: 260 }] },
          { cls: 'is-active', dur: 0, delay: Math.max(0, at - (prev.delay ?? 0) - (prev.dur ?? 300)) },
        ];
        targets[markId] = isVisible(markId)
          ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...markTarget, ...POP_ANIM, delay: Math.max(0, at - 140) }]
          : { ...markTarget, ...POP_ANIM, delay: at };
      } else if (isVisible(markId)) {
        targets[markId] =
          prevMarks[id] === label
            ? { ...markTarget, ...GLIDE_ANIM, delay: nodeReadyAt[id] ? 160 : 0 }
            : [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...markTarget, ...POP_ANIM, delay: Math.max(0, at - 140) }];
      } else {
        targets[markId] = { ...markTarget, ...POP_ANIM, delay: at + 60 };
      }
    }
    prevMarks = nextMarks;

    const allDoneAt = Math.max(maxNodeEnd, walkEnd, tourEnd);
    if (levels) {
      const maxDepth = Math.max(...activeIds.map((id) => tree[id].length));
      for (let d = 0; d <= maxDepth; d++) {
        const rowIds = activeIds.filter((id) => tree[id].length === d).sort(byOrder);
        if (!rowIds.length) continue;
        const pos = pathPos(tree[rowIds[0]]);
        const at = allDoneAt + 200 + d * 420;
        const onRight = tree[rowIds[0]].endsWith('R');
        const levelId = `level-${d}${onRight ? '-r' : ''}`;
        const tagPos = onRight
          ? { x: pos.x + NODE_SIZE.w, y: pos.y, z: NODE_SIZE.h / 2 }
          : { x: pos.x, y: pos.y + NODE_SIZE.d, z: NODE_SIZE.h / 2 };
        targets[levelId] = isVisible(levelId) ? { ...tagPos, ...GLIDE_ANIM, delay: 160 } : { ...tagPos, ...POP_ANIM, delay: at };
        if (!isVisible(levelId)) {
          for (const id of rowIds) {
            if (!Array.isArray(targets[id])) {
              targets[id] = { ...targets[id], fx: [{ type: 'hop', at, amp: 8, dur: 280 }] };
            }
          }
        }
      }
    }

    if (say && !walk) {
      const sayTarget = { ...nodeTop(tree[say.at] ?? say.at), text: say.text, ...POP_ANIM, delay: allDoneAt + 120 };
      targets.say = isVisible('say')
        ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...sayTarget, delay: Math.max(0, sayTarget.delay - 140) }]
        : sayTarget;
    }

    return { targets, spots };
  }

  for (const id of ids) {
    stage.get(`edge-${id}`).update = ({ ends }) => {
      stage.get(`edge-${id}`).ends = ends ?? stage.get(`edge-${id}`).ends;
    };
  }

  return {
    show(state, { animate = true, intro = false } = {}) {
      const { targets, spots } = buildTransition(state, intro);
      stage.set(targets, { animate });
      if (!animate) {
        for (const id of ids) {
          if (prevParents[id]) stage.get(`edge-${id}`).ends = [id, prevParents[id]];
        }
      }
      if (animate) spots.forEach(stage.spot);
    },
    destroy: stage.destroy,
  };
}
