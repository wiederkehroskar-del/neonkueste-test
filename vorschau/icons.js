const paths = {
  bank:'<path d="M2 9 12 3l10 6H2Zm1 11h18M6 12v5m6-5v5m6-5v5"/>',
  ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V6Zm12 1v2m0 3v1m0 3v1"/>',
  brand:'<path d="M2 19 8.5 8l3.3 5.2L15.4 6 22 19H2Z" stroke-width="1.8"/><path d="M8.5 8V4h8.2M10 4v4m5.4-2 2 4.4M7 15h3.4" stroke-width="1.6"/>',
  map:'<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
  garage:'<path d="m3 10 9-6 9 6v10H3Z"/><path d="M7 20v-8h10v8M7 15h10M7 17.5h10"/>',
  keyboard:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h1m4 0h1m4 0h1M7 14h10"/>',
  players:'<circle cx="8" cy="7" r="3"/><path d="M2 20v-2a6 6 0 0 1 12 0v2M16 4a3 3 0 0 1 0 6m1 3a5 5 0 0 1 5 5v2"/>',
  mute:'<path d="M11 5 6 9H3v6h3l5 4zM16 10l5 5m0-5-5 5"/>',
  sound:'<path d="M11 5 6 9H3v6h3l5 4zM15 9a4 4 0 0 1 0 6m2.5-8.7a7.5 7.5 0 0 1 0 11.4"/>',
  wallet:'<path d="M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h14v10H6a3 3 0 0 1-3-3V7m17 5h-5a2 2 0 0 0 0 4h5m-4-2h.1"/>',
  shield:'<path d="M12 22c5-2.3 8-6.1 8-11V5l-8-3-8 3v6c0 4.9 3 8.7 8 11Z"/><path d="M9 12l2 2 4-4"/>',
  flag:'<path d="M5 22V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
  star:'<path d="m12 2.6 2.8 5.7 6.2.9-4.5 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.2l6.2-.9z"/>',
  pin:'<path d="M19 10c0 4.5-7 10-7 10s-7-5.5-7-10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  walk:'<circle cx="13.5" cy="4.5" r="2"/><path d="m7 21 3.4-5.4m5.6 5.4-2-5-3-2 1.5-5.3M7 12l2-3 3.5-.3 3 4 3 .3"/>',
  right:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  left:'<path d="M20 12H5m6-6-6 6 6 6"/>',
  up:'<path d="M12 20V5m-6 6 6-6 6 6"/>',
  down:'<path d="M12 4v15m-6-6 6 6 6-6"/>',
  'circle-help':'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.3-3 4m.1 3h.01"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>',
  car:'<path d="m4 10 2-5h12l2 5M4 19v2m16-2v2M3 13a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v6H3zM6 15h2m8 0h2"/>',
  signpost:'<path d="M11 21V3m2 8h5l3-3-3-3H5v6h6M11 17H6l-3-2 3-2h5"/>',
  city:'<path d="M3 21h18V10h-6M3 21V9h5m0 12V3h7v18m-4-13h1m-1 4h1m-1 4h1m5-2h1m-1 3h1m-13-3h1m-1 3h1"/>',
  house:'<path d="m3 11 9-7 9 7m-2-1v10H5V10m5 10v-6h4v6"/>',
  mountain:'<path d="m2.5 19 7.5-13 3.2 5.5 3-4.5 5.5 12h-19Zm5-8 2.5 2 2.3-2"/>',
  palm:'<path d="M4 21h16m-9-.2c2-5.4 2.4-9.5 1-13.4M12 7.5C8 4.1 4.4 6.1 3 9.3c3.3-1.1 6.4-1.1 9-1.8Zm0 0C9 2.9 13 1.8 16.2 3c-1.7 1.3-3 2.8-4.2 4.5Zm0 0c3.8-3.4 7.5-1.7 9 1.4-3.2-.6-6.2-.9-9-1.4Zm0 0C8.1 7.7 6.2 10.9 7.3 14c1.8-2.6 3.5-5 4.7-6.5Zm0 0c3.7.2 6 2.7 5.7 5.9-2-2.3-3.6-4.1-5.7-5.9Z"/>',
  shop:'<path d="M3 10h18l-2-6H5l-2 6Zm1 3v7h16v-7m-11 7v-5h6v5m-12-10v1a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0v-1M9 10l1-6m5 6-1-6"/>',
  anchor:'<circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V22M4 13H2v3m20 0v-3h-2M2 15a10 7 0 0 0 20 0"/>',
  boat:'<path d="m2 13 10-4 10 4-3 6H5l-3-6Zm6-2V5h8v6M2 22c2 0 3-1.5 5-1.5S10 22 12 22s3-1.5 5-1.5S20 22 22 22"/>',
  talk:'<path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 7h.01M12 11h.01M17 11h.01"/>',
  package:'<path d="m3 7 9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10M7.5 5l9 4"/>',
  door:'<path d="M4 21h16M7 21V4h10v17m-4-8h.01"/>',
  heli:'<path d="M3 13h4l2-4h4a6 6 0 0 1 6 6H8l-5-2Zm9-4V5m-7 0h14M4 13l-1-4m6 10h11m-8-4v4m5-4v4"/>',
  plane:'<path d="m12 2 2 3v5l7 4v2l-7-2v4l2 2v2l-4-2-4 2v-2l2-2v-4l-7 2v-2l7-4V5l2-3Z"/>',
  lift:'<path d="m2 7 20-4m-9 2v7m-6-1v6c0 1.1.9 2 2 2h9v-4h-8m0 4v2m6-2v2"/>',
  ski:'<path d="m4 17 10-12m-6 15L18 8M2 15l2 2 2-.3M6 18l2 2 2-.3m5-9 6 4m-7-2 2-2"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4m-4 4v2"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  spark:'<path d="M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3 3m8 8 3 3m0-14-3 3m-8 8-3 3"/>',
};
export function icon(name, className = '') {
  return `<span data-icon="${name}"${className ? ` class="${className}"` : ''} aria-hidden="true">${svg(name)}</span>`;
}
export function svg(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] ?? ''}</svg>`;
}
export function fillIcons(root = document) {
  for (const node of root.querySelectorAll('[data-icon]:empty')) node.innerHTML = svg(node.dataset.icon);
}
