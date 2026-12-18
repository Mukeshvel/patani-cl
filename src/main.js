import {
  ACTIVE_LESSON_IDS,
  DEFAULT_LESSON_ID,
  getLessonTitle,
  markLessonDone,
  recordRecentLesson,
} from './engine/store.js';
import { LESSONS } from './lessons/index.js';
import { renderHeader } from './ui/Header.js';
import { renderLessonHead } from './ui/LessonHead.js';
import { initSearch } from './ui/SearchModal.js';
import {
  animateSidebarSync,
  bindMobileDrawer,
  bindSidebar,
  renderSidebar,
} from './ui/Sidebar.js';
import { bindStepsBar, renderStepsBar, updateStepsBar } from './ui/StepsBar.js';
import { initTheme } from './ui/Theme.js';
import { bindSoonToasts } from './ui/Toast.js';

// LESSONS imported from ./lessons/index.js (all 86 lessons)

const appRoot = document.querySelector('#app');
let slots = {};

const state = {
  lesson: null,
  index: 0,
  scene: null,
  cards: [],
};

const controller = {
  get lesson() {
    return state.lesson;
  },
  get scene() {
    return state.scene;
  },
  go: goToStep,
  next: () => goToStep(state.index + 1),
  back: () => goToStep(state.index - 1),
  open: openLesson,
  nextLesson() {
    const idx = ACTIVE_LESSON_IDS.indexOf(state.lesson.id);
    const nextId = ACTIVE_LESSON_IDS[(idx + 1) % ACTIVE_LESSON_IDS.length];
    if (nextId === state.lesson.id) return null;
    return {
      lesson: { id: nextId, title: getLessonTitle(nextId) },
      wrapped: idx === ACTIVE_LESSON_IDS.length - 1,
    };
  },
};

function mountShell() {
  appRoot.innerHTML = `
  <div class="app">
    ${renderHeader()}
    <div class="workspace">
      <aside class="sidebar" data-slot="sidebar"></aside>
      <main class="card lesson">
        <header class="lesson__head" data-slot="head"></header>
        <section class="panel system-view" aria-label="Diagram">
          <div class="system-view__stage" data-slot="stage"></div>
        </section>
        <section class="panel steps" data-slot="steps"></section>
      </main>
      <aside class="rail" data-slot="rail"></aside>
    </div>
    <div class="scrim" data-menu-close></div>
  </div>`;

  slots = Object.fromEntries(
    [...appRoot.querySelectorAll('[data-slot]')].map((el) => [el.dataset.slot, el])
  );
}

function updateChrome() {
  slots.sidebar.innerHTML = renderSidebar(state.lesson.id);
  animateSidebarSync(slots.sidebar);
  slots.head.innerHTML = renderLessonHead(state.lesson);
}

function goToStep(idx, { intro = false } = {}) {
  const { lesson, scene } = state;
  if (!lesson || idx < 0 || idx >= lesson.steps.length) return;

  state.index = idx;
  scene.show(lesson.steps[idx].state, { intro });
  updateStepsBar(slots.steps, idx, { instant: intro });
  for (const card of state.cards) card.update(idx);

  if (!intro && idx === lesson.steps.length - 1 && markLessonDone(lesson.id)) {
    updateChrome();
  }
  history.replaceState(null, '', `#/${lesson.id}/${idx + 1}`);
  recordRecentLesson(lesson.id, idx);
}

function openLesson(id, stepIdx = 0) {
  const lesson = LESSONS[id] ?? LESSONS[DEFAULT_LESSON_ID];
  const hadFocusInRail = slots.rail.contains(document.activeElement);

  for (const card of state.cards) card.destroy?.();
  state.scene?.destroy();

  state.lesson = lesson;
  state.index = -1;
  state.scene = lesson.createScene(slots.stage);
  state.cards = lesson.cards.map((createCard) => createCard(controller));

  updateChrome();
  slots.steps.innerHTML = renderStepsBar(lesson.steps);
  slots.rail.replaceChildren(...state.cards.map((c) => c.el));

  const clampedStep = Math.min(Math.max(stepIdx, 0), lesson.steps.length - 1);
  goToStep(clampedStep, { intro: true });

  for (const el of [slots.head, slots.steps, ...slots.rail.children]) {
    el.classList.remove('is-fresh');
    el.offsetWidth;
    el.classList.add('is-fresh');
  }

  if (hadFocusInRail) {
    slots.rail.querySelector('.btn--primary:not(:disabled)')?.focus();
  }
  document.title = `${lesson.title} · Algo Lab`;
  window.scrollTo(0, 0);
}

function handleHashChange() {
  const [, id, stepStr] = location.hash.split('/');
  const step = Number.parseInt(stepStr, 10) - 1;
  if (state.lesson === null || state.lesson.id !== id || (!Number.isNaN(step) && step !== state.index)) {
    openLesson(id, Number.isNaN(step) ? 0 : step);
  }
}

function boot() {
  mountShell();
  bindSidebar(slots.sidebar);
  bindMobileDrawer(appRoot.querySelector('.app'));
  bindStepsBar(slots.steps);
  slots.steps.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-step]');
    if (btn) goToStep(Number(btn.dataset.step));
  });

  initSearch(Object.values(LESSONS));
  initTheme();
  bindSoonToasts();

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') controller.next();
    else if (e.key === 'ArrowLeft') controller.back();
  });

  window.addEventListener('hashchange', handleHashChange);
  handleHashChange();
}

boot();
