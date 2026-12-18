import {
  CURRICULUM,
  TOTAL_LESSONS,
  getDoneCount,
  getLessonLocation,
  isLessonDone,
} from '../engine/store.js';
import { icon } from './icons.js';

const pad2 = (n) => String(n).padStart(2, '0');
let openChapter = null;
let renderedOpenChapter;
let lastLessonId = null;

export function syncSidebarOpen(sidebarEl) {
  for (const ch of sidebarEl.querySelectorAll('.tree__chapter')) {
    const isOpen = Number(ch.dataset.chapter) === openChapter;
    ch.classList.toggle('is-open', isOpen);
    ch.querySelector('.tree__row').setAttribute('aria-expanded', String(isOpen));
  }
  renderedOpenChapter = openChapter;
}

export function animateSidebarSync(sidebarEl) {
  if (renderedOpenChapter !== openChapter) {
    requestAnimationFrame(() => requestAnimationFrame(() => syncSidebarOpen(sidebarEl)));
  }
}

export function renderSidebar(activeLessonId) {
  const loc = getLessonLocation(activeLessonId);
  if (loc && activeLessonId !== lastLessonId) openChapter = loc.chapter;
  lastLessonId = activeLessonId;
  if (renderedOpenChapter === undefined) renderedOpenChapter = openChapter;

  const chaptersHtml = CURRICULUM.chapters
    .map((ch, idx) => {
      const isCurrent = idx === loc?.chapter;
      const isOpen = renderedOpenChapter === idx;
      const doneInChapter = ch.lessons.filter((l) => l.id && isLessonDone(l.id)).length;

      const lessonsHtml = ch.lessons
        .map((lesson) => {
          const done = lesson.id && isLessonDone(lesson.id);
          const ic = icon(done ? 'fileCheck' : 'file');
          if (!lesson.id) {
            return `<li role="none"><button class="tree__lesson is-soon" type="button" role="treeitem" data-soon="${lesson.title} is coming soon.">${ic}<span>${lesson.title}</span></button></li>`;
          }
          const isActive = lesson.id === activeLessonId;
          return `
            <li role="none">
              <a class="tree__lesson${isActive ? ' is-active' : ''}${done ? ' is-done' : ''}" href="#/${lesson.id}" role="treeitem"${isActive ? ' aria-current="page"' : ''}>
                ${ic}<span>${lesson.title}</span>
              </a>
            </li>`;
        })
        .join('');

      return `
        <li class="tree__chapter${isCurrent ? ' is-current' : ''}${isOpen ? ' is-open' : ''}" role="none" data-chapter="${idx}">
          <button class="tree__row" type="button" role="treeitem" aria-expanded="${isOpen}">
            ${icon('chevronRight', 'tree__caret')}
            ${icon('folder', 'tree__folder')}
            <span class="tree__title">${pad2(idx + 1)}. ${ch.title}</span>
            <span class="tree__count">${doneInChapter}/${ch.lessons.length}</span>
          </button>
          <div class="tree__fold"><ul class="tree__lessons" role="group">${lessonsHtml}</ul></div>
        </li>`;
    })
    .join('');

  const doneCount = getDoneCount();
  return `
    <header class="sidebar__head">
      ${icon('folder', 'sidebar__icon')}
      <h2>Course</h2>
      <span>${TOTAL_LESSONS} lessons</span>
    </header>
    <ul class="tree" role="tree" aria-label="Course">${chaptersHtml}</ul>
    <div class="progress-pill" role="status" aria-label="Progress: ${doneCount} of ${TOTAL_LESSONS} lessons finished">
      <strong>Progress</strong>
      <span class="meter"><span style="width:${(doneCount / TOTAL_LESSONS) * 100}%"></span></span>
      <span class="progress-pill__count">${doneCount} / ${TOTAL_LESSONS}</span>
    </div>`;
}

export function bindSidebar(sidebarEl) {
  sidebarEl.addEventListener('click', (e) => {
    const row = e.target.closest('.tree__row');
    if (!row) return;
    const chIdx = Number(row.parentElement.dataset.chapter);
    openChapter = openChapter === chIdx ? null : chIdx;
    syncSidebarOpen(sidebarEl);
  });
}

const mobileDrawerQuery = matchMedia('(max-width: 1259.98px)');
let drawerAppEl = null;
const isMenuOpen = () => drawerAppEl?.classList.contains('is-menu-open') ?? false;
let setMenuOpenFn = () => {};

export function bindMobileDrawer(appEl) {
  const sidebarEl = appEl.querySelector('.sidebar');
  const firstBind = drawerAppEl === null;
  drawerAppEl = appEl;

  function setMenuOpen(open, { focus = false } = {}) {
    const wasOpen = isMenuOpen();
    appEl.classList.toggle('is-menu-open', open);
    document.documentElement.classList.toggle('is-locked', open);
    for (const btn of appEl.querySelectorAll('[data-menu]')) {
      btn.setAttribute('aria-expanded', String(open));
    }
    sidebarEl.inert = mobileDrawerQuery.matches && !open;
    if (focus) {
      if (open) {
        const target =
          sidebarEl.querySelector('.tree__lesson.is-active') ??
          sidebarEl.querySelector('.tree__row');
        target?.scrollIntoView({ block: 'center' });
        target?.focus({ preventScroll: true });
      } else if (wasOpen) {
        appEl.querySelector('[data-menu]')?.focus();
      }
    }
  }

  appEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-menu]')) {
      setMenuOpen(!isMenuOpen(), { focus: true });
    } else if (e.target.closest('[data-menu-close], a.tree__lesson')) {
      setMenuOpen(false);
    }
  });

  setMenuOpenFn = setMenuOpen;
  setMenuOpen(false);

  if (firstBind) {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isMenuOpen()) setMenuOpenFn(false, { focus: true });
    });
    window.addEventListener('hashchange', () => setMenuOpenFn(false));
    mobileDrawerQuery.addEventListener('change', () => setMenuOpenFn(false));
  }
}
