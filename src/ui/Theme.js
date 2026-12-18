import { icon } from './icons.js';

const THEME_KEY = 'algolab:theme';
const darkQuery = matchMedia('(prefers-color-scheme: dark)');

function getStoredTheme() {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'dark' || v === 'light' ? v : null;
  } catch {
    return null;
  }
}

const currentTheme = () =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === 'dark';
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', isDark ? '#0b0c0e' : '#f7f4ee');
  for (const btn of document.querySelectorAll('[data-theme-toggle]')) {
    btn.innerHTML = icon(isDark ? 'sun' : 'moon');
    btn.setAttribute(
      'aria-label',
      isDark ? 'Switch to the light theme' : 'Switch to the dark theme'
    );
  }
}

function transitionTheme(theme) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduced) {
    applyTheme(theme);
  } else {
    document.startViewTransition(() => applyTheme(theme));
  }
}

export function initTheme() {
  applyTheme(getStoredTheme() ?? (darkQuery.matches ? 'dark' : 'light'));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-theme-toggle]')) return;
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    transitionTheme(next);
  });
  darkQuery.addEventListener('change', (e) => {
    if (!getStoredTheme()) applyTheme(e.matches ? 'dark' : 'light');
  });
}
