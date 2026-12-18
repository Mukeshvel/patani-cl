import { createIso, round2, stageGridMarkup } from './iso.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const DEFAULT_DUR = 560;
const BOB_CONFIG = { period: 3.4, easeIn: 0.45, easeOut: 0.16 };
const ZERO_OFFSET = { dz: 0, dx: 0, sx: 1, sy: 1 };
const MAX_ZOOM = 2;
const ROOM_DEFAULT = { side: 34, above: 70, below: 38 };
const RE_OVERLAY = /\b(tag|runner)\b/;
const RE_TAG = /\btag\b/;
const MOBILE_BASE_W = 660;
const MOBILE_MAX_SCALE = 1.8;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;

export const EASINGS = {
  linear: (t) => t,
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
  drop: (t) => t ** 2.3,
};

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

const isHidden = (actor) => actor.props.o <= 0.001;

function propsMatch(a, b) {
  for (const k in b) {
    if (Math.abs((a[k] ?? 0) - b[k]) > 0.001) return false;
  }
  return true;
}

function buildPolyline(points) {
  const lengths = [0];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0, z0] = points[i - 1];
    const [x1, y1, z1] = points[i];
    lengths.push(lengths[i - 1] + Math.hypot(x1 - x0, y1 - y0, z1 - z0));
  }
  return { points, lengths, total: lengths[lengths.length - 1] };
}

function samplePolyline(line, t) {
  if (line.total === 0) return line.points[line.points.length - 1];
  const dist = clamp01(t) * line.total;
  let seg = 1;
  while (seg < line.points.length - 1 && line.lengths[seg] < dist) seg += 1;
  const segLen = line.lengths[seg] - line.lengths[seg - 1] || 1;
  const localT = (dist - line.lengths[seg - 1]) / segLen;
  return line.points[seg - 1].map((v, idx) => lerp(v, line.points[seg][idx], localT));
}

const mobileQuery =
  typeof matchMedia === 'function' ? matchMedia('(max-width: 899.98px)') : null;

export function createStage(
  container,
  {
    view,
    origin,
    floor = 0,
    defs = '',
    label = 'Isometric diagram',
    flowDepth = 650,
    room: roomOverrides = {},
    bare = false,
    sceneClass = '',
  }
) {
  const room = { ...ROOM_DEFAULT, ...roomOverrides };
  const viewStr = view.join(' ');
  const iso = createIso({ angle: 25, origin });

  container.style.setProperty('--view-w', view[2]);
  container.style.setProperty('--view-h', view[3]);
  const cls = ['scene', bare && 'scene--bare', sceneClass].filter(Boolean).join(' ');
  container.innerHTML = `${stageGridMarkup(iso, viewStr, floor)}
    <svg class="${cls}" viewBox="${viewStr}" role="img" aria-label="${label}">
      <defs>${defs}</defs>
    </svg>`;

  const svgEl = container.querySelector('.scene');
  const gridEl = container.querySelector('.stage-grid');
  const actors = new Map();

  let currentView = { x: view[0], y: view[1], w: view[2], h: view[3] };
  let lastBounds = null;
  let cameraDelay = 0;
  let hasShown = false;
  let cameraRaf = 0;
  let animRaf = 0;
  let lastFrameTime = 0;
  let needsSort = false;
  let labelScale = 1;

  const beadsLayer = { depth: flowDepth, el: document.createElementNS(SVG_NS, 'g') };
  beadsLayer.el.setAttribute('class', 'beads');
  svgEl.append(beadsLayer.el);

  const extraLayers = new Set([beadsLayer]);
  let activeFlows = [];
  let activeBeads = [];
  let timers = [];

  const schedule = (fn, ms) => timers.push(setTimeout(fn, ms));

  function applyViewBox() {
    const str = [currentView.x, currentView.y, currentView.w, currentView.h]
      .map(round2)
      .join(' ');
    svgEl.setAttribute('viewBox', str);
    gridEl.setAttribute('viewBox', str);
  }

  function fitBox(bounds) {
    const cw = container.clientWidth || view[2];
    const ch = container.clientHeight || view[3];
    const paddedW = bounds.w + room.side * 2;
    const paddedH = bounds.h + room.above + room.below;
    const scale = Math.min(cw / paddedW, ch / paddedH, MAX_ZOOM);
    const vw = cw / scale;
    const vh = ch / scale;
    return {
      x: bounds.x - room.side + (paddedW - vw) / 2,
      y: bounds.y - room.above + (paddedH - vh) / 2,
      w: vw,
      h: vh,
    };
  }

  function animateCamera(target, instant = false) {
    cancelAnimationFrame(cameraRaf);
    if (instant || prefersReducedMotion()) {
      currentView = target;
      applyViewBox();
      return;
    }
    const startView = { ...currentView };
    const startTime = performance.now();
    const dur = target.w > startView.w ? 620 : 860;
    const tick = (now) => {
      const p = Math.min(1, (now - startTime) / dur);
      const eased = EASINGS.inOut(p);
      for (const k of ['x', 'y', 'w', 'h']) {
        currentView[k] = startView[k] + (target[k] - startView[k]) * eased;
      }
      applyViewBox();
      if (p < 1) cameraRaf = requestAnimationFrame(tick);
    };
    cameraRaf = requestAnimationFrame(tick);
  }

  function measureVisibleBounds() {
    const ctm = svgEl.getScreenCTM();
    if (!ctm) return null;
    const merge = (acc, box) =>
      acc
        ? [
            Math.min(acc[0], box[0]),
            Math.min(acc[1], box[1]),
            Math.max(acc[2], box[2]),
            Math.max(acc[3], box[3]),
          ]
        : box;

    let all = null;
    let solid = null;
    for (const actor of actors.values()) {
      if (actor.props.o < 0.5) continue;
      const rect = actor.el.getBoundingClientRect();
      if (!rect.width && !rect.height) continue;
      const box = [
        (rect.left - ctm.e) / ctm.a,
        (rect.top - ctm.f) / ctm.d,
        (rect.right - ctm.e) / ctm.a,
        (rect.bottom - ctm.f) / ctm.d,
      ];
      all = merge(all, box);
      if (!RE_OVERLAY.test(actor.base)) solid = merge(solid, box);
    }
    const toRect = (b) => b && { x: b[0], y: b[1], w: b[2] - b[0], h: b[3] - b[1] };
    return all && { all: toRect(all), solid: toRect(solid) };
  }

  function measurePredictedBounds(predictedProps) {
    const snapshot = [...predictedProps.keys()].map((a) => [a, a.props, a.offset]);
    for (const [actor, props] of predictedProps) {
      actor.props = props ?? { ...actor.props, o: 0 };
      actor.offset = ZERO_OFFSET;
    }
    for (const actor of predictedProps.keys()) renderActor(actor);
    const bounds = measureVisibleBounds();
    for (const [actor, props, offset] of snapshot) {
      actor.props = props;
      actor.offset = offset;
    }
    for (const actor of predictedProps.keys()) renderActor(actor);
    return bounds;
  }

  function updateCamera(bounds, instant = false) {
    if (!bounds) return;
    const { all, solid } = bounds;
    const prevSolid = lastBounds?.solid;
    const tol = (dim) => Math.max(4, dim * 0.015);
    const solidMoved =
      !prevSolid ||
      !solid ||
      ['x', 'y', 'w', 'h'].some(
        (k) => Math.abs(solid[k] - prevSolid[k]) > tol(k === 'x' || k === 'w' ? solid.w : solid.h)
      );

    lastBounds = bounds;
    const target = fitBox(all);
    const fitsInView =
      all.x >= currentView.x + 6 &&
      all.y >= currentView.y + 6 &&
      all.x + all.w <= currentView.x + currentView.w - 6 &&
      all.y + all.h <= currentView.y + currentView.h - 6;
    const sameAspect = Math.abs(target.w / target.h - currentView.w / currentView.h) < 0.01;
    const closeEnough =
      sameAspect &&
      ['x', 'y', 'w', 'h'].every((k) => Math.abs(target[k] - currentView[k]) < currentView.w * 0.01);

    if (!instant && (closeEnough || (!solidMoved && fitsInView && sameAspect && target.w >= currentView.w * 0.9))) {
      return;
    }
    animateCamera(target, instant);
  }

  function unionBounds(a, b) {
    const x = Math.min(a.x, b.x);
    const y = Math.min(a.y, b.y);
    return {
      x,
      y,
      w: Math.max(a.x + a.w, b.x + b.w) - x,
      h: Math.max(a.y + a.h, b.y + b.h) - y,
    };
  }

  function ensureBoundsVisible(rect) {
    const fits =
      rect.x >= currentView.x + 6 &&
      rect.y >= currentView.y + 6 &&
      rect.x + rect.w <= currentView.x + currentView.w - 6 &&
      rect.y + rect.h <= currentView.y + currentView.h - 6;
    if (!fits) animateCamera(fitBox(rect));
  }

  function updateLabelScale() {
    const next = mobileQuery?.matches
      ? Math.min(MOBILE_MAX_SCALE, Math.max(1, MOBILE_BASE_W / (container.clientWidth || MOBILE_BASE_W)))
      : 1;
    if (Math.abs(next - labelScale) < 0.02) return;
    labelScale = next;
    for (const actor of actors.values()) {
      if (actor.label) renderActor(actor);
    }
  }

  updateLabelScale();
  const resizeObserver =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => {
          updateLabelScale();
          if (lastBounds) updateCamera(lastBounds, true);
        });
  resizeObserver?.observe(container);

  const stageContext = { iso, get: (id) => actors.get(id) };

  function defaultDraw(props, el, _ctx, actor) {
    const { offset, pivot } = actor;
    const riderDz = actor.rides ? (actors.get(actor.rides)?.offset.dz ?? 0) : 0;
    const z = (props.z ?? 0) + offset.dz + riderDz;
    const [px, py] = iso.project(props.x ?? 0, props.y ?? 0, z);

    if (actor.shadow) {
      const heightAboveGround = Math.max(0, z - (props.g ?? z));
      const shadowOpacity =
        Math.min(1, heightAboveGround / 10) * (1 - Math.min(1, heightAboveGround / 170) * 0.75);
      actor.shadow.style.display = shadowOpacity < 0.02 ? 'none' : '';
      actor.shadow.setAttribute('transform', `translate(0 ${round2(heightAboveGround)})`);
      actor.shadow.style.opacity = round2(shadowOpacity);
    }

    let transform = `translate(${round2(px + offset.dx)} ${round2(py)})`;
    const lScale = actor.label ? labelScale : 1;
    const sx = props.s * offset.sx * lScale;
    const sy = props.s * offset.sy * lScale;
    if (Math.abs(sx - 1) > 0.002 || Math.abs(sy - 1) > 0.002) {
      transform += ` translate(${pivot[0]} ${pivot[1]}) scale(${round2(sx * 10) / 10} ${round2(sy * 10) / 10}) translate(${-pivot[0]} ${-pivot[1]})`;
    }
    el.setAttribute('transform', transform);
  }

  function renderActor(actor) {
    const { o } = actor.props;
    actor.el.style.display = o <= 0.001 ? 'none' : '';
    actor.el.style.opacity = o >= 0.999 ? '' : round2(o);
    actor.draw(actor.props, actor.el, stageContext, actor);
    actor.shape?.(actor.props, actor.el, stageContext, actor);
  }

  function add(
    id,
    {
      markup = '',
      className = '',
      props = {},
      depth = 0,
      pivot = [0, 0],
      draw = defaultDraw,
      shape,
      tracks = [],
      rides = null,
      setText,
      update,
    } = {}
  ) {
    const el = document.createElementNS(SVG_NS, 'g');
    el.innerHTML = markup;
    const actor = {
      id,
      el,
      base: `actor ${className}`.trim(),
      label: RE_TAG.test(className),
      cls: '',
      text: undefined,
      props: { o: 0, s: 1, ...props },
      depth,
      pivot: pivot.map(round2),
      draw,
      shape,
      tracks,
      rides,
      setText,
      update,
      tween: null,
      queue: [],
      fx: [],
      bob: 0,
      bobNow: 0,
      bobPhase: 0,
      bobSign: 1,
      linger: 0,
      offset: ZERO_OFFSET,
      live: false,
      shadow: el.querySelector(':scope > .shadow'),
    };
    el.setAttribute('class', actor.base);
    el.dataset.actor = id;
    svgEl.append(el);
    actors.set(id, actor);
    needsSort = true;
    renderActor(actor);
    return actor;
  }

  function sortLayers() {
    needsSort = false;
    const sorted = [...actors.values(), ...extraLayers].sort((a, b) => a.depth - b.depth);
    let dirty = false;
    let cursor = svgEl.firstElementChild;
    for (const item of sorted) {
      if (cursor.nextElementSibling !== item.el) dirty = true;
      cursor = item.el;
    }
    if (dirty) svgEl.append(...sorted.map((item) => item.el));
  }

  function applyDress(actor, { cls, text, depth }) {
    if (cls !== undefined && cls !== actor.cls) {
      actor.cls = cls;
      actor.el.setAttribute('class', `${actor.base} ${cls}`.trim());
    }
    if (text !== undefined && text !== actor.text) {
      actor.text = text;
      actor.setText?.(text, actor.el);
    }
    if (depth !== undefined && depth !== actor.depth) {
      actor.depth = depth;
      needsSort = true;
    }
  }

  function setBob(actor, amp, sign = 1) {
    if (amp && actor.bobNow < 0.01) {
      actor.bobPhase = 0;
      actor.bobSign = sign;
    }
    actor.bob = amp;
  }

  function advanceQueue(actor, now) {
    const keyframe = actor.queue.shift();
    if (!keyframe) {
      actor.tween = null;
      return;
    }
    const {
      cls,
      depth,
      text,
      data,
      delay = 0,
      dur = DEFAULT_DUR,
      ease = 'inOut',
      arc = 0,
      path,
      land = 0,
      bob = 0,
      enter,
      from,
      fx,
      ...rest
    } = keyframe;

    const to = { ...actor.props, o: 1, s: 1, ...rest };
    if (isHidden(actor) && to.o > 0) {
      actor.props = { ...to, ...from, o: 0 };
      if (enter) {
        for (const k in enter) actor.props[k] += enter[k];
      }
    }
    const unchanged = propsMatch(actor.props, to);
    if (!unchanged) actor.bob = 0;
    const fromProps = { ...actor.props };

    actor.tween = {
      from: fromProps,
      to,
      start: now + delay,
      dur: unchanged ? 0 : dur,
      ease: EASINGS[ease] ?? EASINGS.inOut,
      arc,
      line: path && !unchanged ? buildPolyline([[fromProps.x, fromProps.y, fromProps.z], ...path, [to.x, to.y, to.z]]) : null,
      land,
      bob,
      dress: { cls, text, depth },
      begun: false,
      height: fromProps.z,
      falling: false,
    };

    if (data !== undefined) actor.update?.(data, actor.el);
  }

  function stepTween(actor, tween, progress) {
    const { from, to } = tween;
    const eased = tween.ease(progress);
    for (const k in to) {
      if (k !== 'o') actor.props[k] = lerp(from[k] ?? to[k], to[k], eased);
    }
    if (tween.line) {
      [actor.props.x, actor.props.y, actor.props.z] = samplePolyline(tween.line, eased);
    }
    if (tween.arc) {
      actor.props.z += tween.arc * Math.sin(Math.PI * clamp01(eased));
    }
    actor.props.o =
      to.o >= from.o
        ? lerp(from.o, to.o, clamp01(progress / 0.4))
        : lerp(from.o, to.o, progress);
    tween.falling = actor.props.z < tween.height;
    tween.height = actor.props.z;
  }

  function stepFxAndBob(actor, now, dt) {
    if (!actor.fx.length && !actor.bob && !actor.bobNow) {
      actor.offset = ZERO_OFFSET;
      return false;
    }
    let dz = 0;
    let dx = 0;
    let sx = 1;
    let sy = 1;

    actor.fx = actor.fx.filter((fx) => now < fx.start + fx.dur);
    for (const fx of actor.fx) {
      const p = (now - fx.start) / fx.dur;
      if (p < 0) continue;
      const decay = 1 - p;
      if (fx.type === 'squash') {
        const wave = Math.exp(-4.5 * p) * Math.sin(p * Math.PI * 3.5) * 1.5 * decay;
        sy *= 1 - fx.amp * wave;
        sx *= 1 + fx.amp * 0.5 * wave;
      } else if (fx.type === 'shake') {
        dx += fx.amp * Math.sin(p * Math.PI * 6) * decay;
      } else if (fx.type === 'hop') {
        dz += fx.amp * Math.sin(Math.PI * p);
      }
    }

    if (actor.bob || actor.bobNow) {
      const diff = actor.bob - actor.bobNow;
      actor.bobNow += diff * (1 - Math.exp(-dt / (diff > 0 ? BOB_CONFIG.easeIn : BOB_CONFIG.easeOut)));
      if (Math.abs(actor.bob - actor.bobNow) < 0.01) actor.bobNow = actor.bob;
      actor.bobPhase += (dt / BOB_CONFIG.period) * Math.PI * 2;
      dz += actor.bobNow * actor.bobSign * Math.sin(actor.bobPhase);
    }

    actor.offset = { dz, dx, sx, sy };
    return actor.fx.length > 0 || actor.bob !== 0 || actor.bobNow !== 0;
  }

  function stepBeads(dt) {
    for (const flow of activeFlows) {
      for (flow.due += dt * flow.rate; flow.due >= 1; ) {
        flow.due -= 1;
        const circle = document.createElementNS(SVG_NS, 'circle');
        circle.setAttribute('class', `bead ${flow.cls}`.trim());
        circle.setAttribute('r', flow.size);
        beadsLayer.el.append(circle);
        activeBeads.push({ flow, el: circle, d: 0 });
      }
    }
    activeBeads = activeBeads.filter((bead) => {
      const { line, speed, burst } = bead.flow;
      bead.d += speed * dt;
      const [x, y] = samplePolyline(line, bead.d / line.total);
      if (bead.d >= line.total) {
        bead.el.remove();
        if (burst) spawnBeadPop(x, y);
        return false;
      }
      bead.el.setAttribute('transform', `translate(${round2(x)} ${round2(y)})`);
      bead.el.style.opacity = round2(Math.min(1, bead.d / 14, (line.total - bead.d) / 10 + 0.35));
      return true;
    });
  }

  function spawnBeadPop(x, y) {
    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('class', 'bead-pop');
    circle.setAttribute('cx', round2(x));
    circle.setAttribute('cy', round2(y));
    circle.setAttribute('r', 5);
    beadsLayer.el.append(circle);
    setTimeout(() => circle.remove(), 520);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    let keepGoing = activeFlows.length > 0 || activeBeads.length > 0;
    if (keepGoing) stepBeads(dt);

    for (const actor of actors.values()) {
      let tweenMoved = false;
      while (actor.tween) {
        const tw = actor.tween;
        if (now < tw.start) {
          keepGoing = true;
          break;
        }
        if (!tw.begun) {
          tw.begun = true;
          applyDress(actor, tw.dress);
        }
        tweenMoved = true;
        const p = tw.dur > 0 ? (now - tw.start) / tw.dur : 1;
        if (p < 1) {
          stepTween(actor, tw, p);
          keepGoing = true;
          break;
        }
        actor.props = { ...tw.to };
        actor.linger = 2;
        const endAt = tw.start + tw.dur;
        if (tw.land) {
          actor.fx.push({ type: 'squash', amp: tw.land, start: now, dur: 460 });
        }
        if (!actor.queue.length) {
          setBob(actor, tw.bob, tw.falling ? -1 : 1);
        }
        advanceQueue(actor, endAt);
      }

      const trackingLive =
        actor.tracks.some((id) => actors.get(id)?.live) ||
        (actor.rides !== null && actors.get(actor.rides)?.live === true);
      const fxActive = stepFxAndBob(actor, now, dt);
      const lingering = actor.linger > 0;
      if (lingering) actor.linger -= 1;

      if (fxActive || trackingLive || lingering) keepGoing = true;
      if (tweenMoved || fxActive || trackingLive || actor.live) renderActor(actor);
      actor.live = fxActive || actor.tween !== null || lingering;
    }

    if (needsSort) sortLayers();
    animRaf = keepGoing ? requestAnimationFrame(frame) : 0;
  }

  const startLoop = () => {
    if (!animRaf) {
      lastFrameTime = performance.now();
      animRaf = requestAnimationFrame(frame);
    }
  };

  function clearPending() {
    for (const id of timers) clearTimeout(id);
    timers = [];
    activeFlows = [];
    for (const b of activeBeads) {
      b.el.classList.add('is-leaving');
      setTimeout(() => b.el.remove(), 260);
    }
    activeBeads = [];
  }

  function scheduleCamera(predictedBounds, prevBounds, instant, minDelay, maxEnd) {
    if (!predictedBounds || !prevBounds) {
      updateCamera(predictedBounds, instant);
      return;
    }
    const afterDelay = (fn, ms) => (ms > 30 ? schedule(fn, ms) : fn());
    const panAt = cameraDelay || minDelay === Infinity ? 0 : Math.max(0, minDelay - 240);
    const exceeds =
      ['x', 'y'].some((k) => prevBounds.all[k] < predictedBounds.all[k] - 6) ||
      prevBounds.all.x + prevBounds.all.w > predictedBounds.all.x + predictedBounds.all.w + 6 ||
      prevBounds.all.y + prevBounds.all.h > predictedBounds.all.y + predictedBounds.all.h + 6;

    if (!exceeds) {
      afterDelay(() => updateCamera(predictedBounds), panAt);
      return;
    }
    afterDelay(() => ensureBoundsVisible(unionBounds(prevBounds.all, predictedBounds.all)), panAt);
    afterDelay(() => updateCamera(predictedBounds), maxEnd + 80);
  }

  function set(targets, { animate = true } = {}) {
    const now = performance.now();
    const instant = !animate || prefersReducedMotion();
    clearPending();

    const predicted = new Map();
    let minDelay = Infinity;
    let maxEnd = 0;

    for (const actor of actors.values()) {
      const spec = targets[actor.id];
      const frames = spec ? [].concat(spec) : isHidden(actor) ? [] : [{ o: 0, dur: 260 }];
      let endProps = spec ? actor.props : null;
      for (const f of spec ? frames : []) {
        const {
          delay, dur, ease, arc, path, land, bob, enter, from, fx, data, cls, depth, text, ...rest
        } = f;
        endProps = { ...endProps, o: 1, s: 1, ...rest };
      }
      predicted.set(actor, endProps);

      const checkProps = endProps ?? { ...actor.props, o: 0 };
      const changed =
        !RE_OVERLAY.test(actor.base) &&
        Object.keys(checkProps).some(
          (k) => typeof checkProps[k] === 'number' && Math.abs(checkProps[k] - (actor.props[k] ?? 0)) > 0.5
        );
      if (changed) {
        minDelay = Math.min(minDelay, frames[0]?.delay ?? 0);
        maxEnd = Math.max(
          maxEnd,
          frames.reduce((sum, f) => sum + (f.delay ?? 0) + (f.dur ?? DEFAULT_DUR), 0)
        );
      }
    }

    const forceInstantCam = instant || !hasShown;
    const predictedBounds = measurePredictedBounds(predicted);
    const prevBounds = forceInstantCam ? null : measureVisibleBounds();
    const fittedUnion =
      prevBounds && predictedBounds ? fitBox(unionBounds(prevBounds.all, predictedBounds.all)) : null;
    cameraDelay = fittedUnion && fittedUnion.w > currentView.w * 1.05 ? 380 : 0;

    for (const actor of actors.values()) {
      const spec = targets[actor.id];
      if (!spec && isHidden(actor)) {
        actor.tween = null;
        actor.queue = [];
        actor.fx = [];
        continue;
      }
      const frames = spec ? (Array.isArray(spec) ? spec : [spec]) : [{ o: 0, dur: 260 }];
      if (spec) frames[0] = { cls: '', ...frames[0] };
      if (cameraDelay) frames[0] = { ...frames[0], delay: (frames[0].delay ?? 0) + cameraDelay };

      if (instant) {
        for (const f of frames) {
          const {
            delay, dur, ease, arc, path, land, bob, enter, from, fx, data, cls, depth, text, ...rest
          } = f;
          actor.props = { ...actor.props, o: 1, s: 1, ...rest };
          applyDress(actor, { cls, depth, text });
          if (data !== undefined) actor.update?.(data, actor.el);
        }
        actor.tween = null;
        actor.queue = [];
        actor.fx = [];
        actor.bob = 0;
        actor.bobNow = 0;
        actor.offset = ZERO_OFFSET;
        renderActor(actor);
      } else {
        actor.fx = actor.fx.filter((fx) => fx.start <= now);
        for (const fx of frames[0].fx ?? []) {
          actor.fx.push({ dur: 460, amp: 0.08, ...fx, start: now + cameraDelay + (fx.at ?? 0) });
        }
        actor.queue = frames.slice();
        advanceQueue(actor, now);
      }
    }

    if (needsSort) sortLayers();
    scheduleCamera(predictedBounds, prevBounds, forceInstantCam, minDelay + cameraDelay, maxEnd + cameraDelay);
    hasShown = true;
    if (!instant) startLoop();
  }

  function spot({ x, y, z = 0, w, d, depth = 1, at = 0, tone = '' }) {
    if (prefersReducedMotion()) return;
    schedule(() => {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('class', `spot ${tone}`.trim());
      path.setAttribute('d', iso.plate({ x: x - 7, y: y - 7, z, w: w + 14, d: d + 14, r: 9 }).d);
      const layer = { depth, el: path };
      extraLayers.add(layer);
      svgEl.append(path);
      sortLayers();
      setTimeout(() => {
        path.remove();
        extraLayers.delete(layer);
      }, 1500);
    }, at + cameraDelay);
  }

  function flow(items, { after = 0 } = {}) {
    if (prefersReducedMotion()) return;
    schedule(() => {
      activeFlows = items.map(({ route, rate = 0.8, speed = 150, size = 4.6, cls = '', burst = true }) => ({
        line: buildPolyline(route.map(([x, y, z]) => [...iso.project(x, y, z), 0])),
        rate,
        speed,
        size,
        cls,
        burst,
        due: 0.999,
      }));
      startLoop();
    }, after + cameraDelay);
  }

  function destroy() {
    clearPending();
    resizeObserver?.disconnect();
    cancelAnimationFrame(cameraRaf);
    cancelAnimationFrame(animRaf);
    animRaf = 0;
    actors.clear();
    container.innerHTML = '';
  }

  return {
    iso,
    add,
    set,
    spot,
    flow,
    get: (id) => actors.get(id),
    has: (id) => actors.has(id),
    destroy,
  };
}
