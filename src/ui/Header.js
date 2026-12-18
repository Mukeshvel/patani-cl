import { icon, X_MARK_SVG } from './icons.js';

const NAV_ITEMS = [
  { label: 'Learn', icon: 'book', active: true },
  { label: 'Practice', icon: 'code', soon: 'Practice is coming soon.' },
  { label: 'Cheatsheets', icon: 'sheet', soon: 'Cheatsheets are coming soon.' },
  { label: 'Challenges', icon: 'trophy', soon: 'Challenges are coming soon.' },
  { label: 'Progress', icon: 'chart', soon: 'Progress is coming soon.' },
];

const AUTHOR = { handle: '@DilumSanjaya', url: 'https://x.com/DilumSanjaya' };

function searchShortcutHint() {
  const platform =
    navigator.userAgentData?.platform || navigator.platform || navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform) ? '⌘K' : 'Ctrl K';
}

const BRAND_MARK = `
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" style="fill:var(--brand-tile)"/>
    <g fill="none" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round">
      <path d="M16 6.500 25 11l-9 4.500L7 11z" style="fill:var(--coral);stroke:var(--coral)"/>
      <path d="m7 16 9 4.500 9-4.500" style="stroke:var(--brand-line)"/>
      <path d="m7 21 9 4.500 9-4.500" style="stroke:var(--brand-line)"/>
    </g>
  </svg>`;

export function renderHeader() {
  const navHtml = NAV_ITEMS.map((item) =>
    item.soon
      ? `<button class="nav__item" type="button" data-soon="${item.soon}">${icon(item.icon)}<span>${item.label}</span></button>`
      : `<a class="nav__item${item.active ? ' is-active' : ''}" href="#"${item.active ? ' aria-current="page"' : ''}>${icon(item.icon)}<span>${item.label}</span></a>`
  ).join('');

  const isDark = document.documentElement.dataset.theme === 'dark';

  return `
  <header class="topbar">
    <button class="tool-btn tool-btn--icon topbar__menu" type="button" data-menu aria-label="Course contents" aria-expanded="false">${icon('menu')}</button>
    <a class="brand" href="#" aria-label="Algo Lab home">
      <span class="brand__mark">${BRAND_MARK}</span>
      <span class="brand__name">Algo <mark>Lab</mark></span>
    </a>
    <nav class="nav" aria-label="Sections">${navHtml}</nav>
    <div class="topbar__tools">
      <button class="search" type="button" data-search aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" aria-label="Search topics and algorithms">
        ${icon('search')}
        <span class="search__hint">Search topics, algorithms...</span>
        <kbd>${searchShortcutHint()}</kbd>
      </button>
      <button class="tool-btn tool-btn--lang" type="button" data-soon="Only English is enabled in this focused rebuild." aria-label="Language: English">
        ${icon('globe')}<span>EN</span>${icon('chevronDown', 'tool-btn__caret')}
      </button>
      <button class="tool-btn tool-btn--icon" type="button" data-theme-toggle aria-label="${isDark ? 'Switch to the light theme' : 'Switch to the dark theme'}">${icon(isDark ? 'sun' : 'moon')}</button>
      <a class="author" href="${AUTHOR.url}" target="_blank" rel="noopener noreferrer" aria-label="Designed by ${AUTHOR.handle} on X">
        <span class="author__mark">${X_MARK_SVG}</span>
        <span class="author__text"><small>designed by</small><b><mark>${AUTHOR.handle}</mark></b></span>
      </a>
    </div>
  </header>`;
}
