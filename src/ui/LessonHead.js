import { createIso, round2 } from '../engine/iso.js';
import { CURRICULUM, getLessonLocation, isLessonDone } from '../engine/store.js';

const STAIRS_LEN = 58;
const STAIRS_HEIGHT = 20;
const STAIRS_WIDTH = 18;
const STAIRS_PAD = 1.5;

function renderStairsSvg({ count, current, done = [] }) {
  const iso = createIso({ angle: 25 });
  const viewW = 76 * iso.cx + STAIRS_PAD * 2;
  const viewH = 76 * iso.sy + STAIRS_HEIGHT + STAIRS_PAD * 2;
  const proj = createIso({ angle: 25, origin: [STAIRS_PAD, STAIRS_PAD + STAIRS_LEN * iso.sy + STAIRS_HEIGHT] });

  const stepD = STAIRS_LEN / count;
  const stepH = STAIRS_HEIGHT / count;
  let stepsMarkup = '';
  let markerMarkup = '';

  for (let i = count - 1; i >= 0; --i) {
    const cls = i === current ? 'is-current' : done[i] ? 'is-done' : '';
    const p = proj.prism({ x: 0, y: -(i + 1) * stepD, z: 0, w: STAIRS_WIDTH, d: stepD, h: (i + 1) * stepH });
    stepsMarkup += `
      <g class="stairs__step ${cls}">
        <path class="stairs__riser" d="${p.left.d}"/>
        <path class="f-blush" d="${p.right.d}"/>
        <path d="${p.right.d}" fill="url(#stairs-hatch)"/>
        <path class="stairs__tread" d="${p.top.d}"/>
        <path class="s-ink" d="${p.top.d}"/>
        <path class="s-ink" d="${p.base}"/>
        <path class="s-ink" d="${p.edges.left}"/>
        <path class="s-ink" d="${p.edges.front}"/>
        <path class="s-ink" d="${p.edges.right}"/>
      </g>`;

    if (i === current) {
      const [mx, my] = p.center.top;
      markerMarkup = `<circle class="stairs__marker" cx="${round2(mx)}" cy="${round2(my - 3.4)}" r="3"/>`;
    }
  }

  return `
  <svg class="stairs" viewBox="0 0 ${round2(viewW)} ${round2(viewH)}" width="${round2(viewW)}" height="${round2(viewH)}" aria-hidden="true">
    <defs>
      <pattern id="stairs-hatch" width="3.200" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <rect class="p-coral" width="1.800" height="6"/>
      </pattern>
    </defs>
    ${stepsMarkup}
    ${markerMarkup}
  </svg>`;
}

const pad2 = (n) => String(n).padStart(2, '0');

export function renderLessonHead(lesson) {
  const { chapter, lesson: lessonIdx } = getLessonLocation(lesson.id);
  const { title, lessons } = CURRICULUM.chapters[chapter];
  const stairs = renderStairsSvg({
    count: lessons.length,
    current: lessonIdx,
    done: lessons.map((l) => l.id && isLessonDone(l.id)),
  });

  return `
    <h1>${lesson.title}</h1>
    <nav class="trail" aria-label="Where you are">
      <ol class="trail__text">
        <li class="trail__chapter"><span class="trail__num">${pad2(chapter + 1)}</span>${title}</li>
        <li class="trail__lesson eyebrow" aria-current="page">Lesson ${lessonIdx + 1} of ${lessons.length}</li>
      </ol>
      ${stairs}
    </nav>`;
}
