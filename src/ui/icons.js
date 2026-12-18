export const ICONS = {
  book: `<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>`,
  code: `<path d="m17.5 16.5 4.5-4.5-4.5-4.5"/><path d="M6.5 7.5 2 12l4.5 4.5"/><path d="m14.2 4.5-4.4 15"/>`,
  sheet: `<path d="M7 3h6.500L18.500 8v11.500A1.500 1.500 0 0 1 17 21H7a1.500 1.500 0 0 1-1.500-1.500v-15A1.500 1.500 0 0 1 7 3z"/><path d="M13.500 3v5h5"/><path d="M9 13h6"/><path d="M9 16.500h6"/>`,
  trophy: `<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M7.5 21h9"/><path d="M12 15v6"/><path d="M6 3h12v6a6 6 0 0 1-12 0z"/>`,
  chart: `<path d="M4.5 20.5v-7h4v7"/><path d="M10 20.5v-16h4v16"/><path d="M15.5 20.5v-11h4v11"/><path d="M3 20.5h18"/>`,
  search: `<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.4-4.4"/>`,
  arrowLeft: `<path d="M19 12H5"/><path d="m11.5 5.5-6.5 6.5 6.5 6.5"/>`,
  arrowRight: `<path d="M5 12h14"/><path d="m12.5 5.5 6.5 6.5-6.5 6.5"/>`,
  chevronLeft: `<path d="m14.5 18-6-6 6-6"/>`,
  chevronRight: `<path d="m9.5 6 6 6-6 6"/>`,
  chevronDown: `<path d="m6 9.500 6 6 6-6"/>`,
  menu: `<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>`,
  check: `<path d="m5 12.500 4.500 4.500L19 7.500"/>`,
  folder: `<path d="M3 7.500a2 2 0 0 1 2-2h4.100a2 2 0 0 1 1.500.700L12 7.800h7a2 2 0 0 1 2 2v7.700a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>`,
  file: `<path d="M7 3h6.500L18.500 8v11.500A1.500 1.500 0 0 1 17 21H7a1.500 1.500 0 0 1-1.500-1.500v-15A1.500 1.500 0 0 1 7 3z"/><path d="M13.500 3v5h5"/>`,
  fileCheck: `<path d="M7 3h6.500L18.500 8v11.500A1.500 1.500 0 0 1 17 21H7a1.500 1.500 0 0 1-1.500-1.500v-15A1.500 1.500 0 0 1 7 3z"/><path d="m9 13.800 2.200 2.200 4-4.500"/>`,
  list: `<path d="M9.500 6.500h10.500"/><path d="M9.500 12h10.500"/><path d="M9.500 17.500h10.500"/><path d="M4.500 6.500h.500"/><path d="M4.500 12h.500"/><path d="M4.500 17.500h.500"/>`,
  bolt: `<path d="M13 2.500 4.500 13.500H11l-1 8 8.500-11H12z"/>`,
  alert: `<path d="M12 4 2.800 19.500h18.400z"/><path d="M12 10v4.500"/><path d="M12 17.200v.300"/>`,
  globe: `<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.400 2.500 3.700 5.500 3.700 9s-1.300 6.500-3.700 9c-2.400-2.500-3.700-5.500-3.700-9S9.600 5.500 12 3z"/>`,
  moon: `<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>`,
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2"/><path d="M12 19.500v2"/><path d="M2.500 12h2"/><path d="M19.500 12h2"/><path d="m5.300 5.300 1.400 1.400"/><path d="m17.300 17.300 1.400 1.400"/><path d="m5.300 18.700 1.400-1.400"/><path d="m17.300 6.700 1.400-1.400"/>`,
  bulb: `<path d="M15 14c.200-1 .700-1.700 1.500-2.500 1-.900 1.500-2.200 1.500-3.500A6 6 0 0 0 6 8c0 1 .200 2.200 1.500 3.500.700.700 1.300 1.500 1.500 2.500"/><path d="M9 18h6"/><path d="M10 21.500h4"/>`,
};

export const X_MARK_SVG = `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.244 2.250h3.308l-7.227 8.260 8.502 11.240H16.170l-5.214-6.817L4.990 21.750H1.680l7.730-8.835L1.254 2.250H8.080l4.713 6.231zm-1.161 17.520h1.833L7.084 4.126H5.117z"/></svg>`;

export function icon(name, extraClass = '') {
  return `<svg class="${extraClass ? `icon ${extraClass}` : 'icon'}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
}
