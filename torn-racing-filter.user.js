// ==UserScript==
// @name         Torn Racing Filter
// @namespace    https://github.com/anthonyyey/torn-racing-filter
// @version      0.3.0
// @description  Filter the custom races list on the Torn raceway.
// @author       AnthonyGSA
// @license      MIT
// @match        https://www.torn.com/page.php?sid=racing*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function () {
  'use strict';

  const KEY = 'torn-racing-filter';
  const DEFAULTS = { text: '', maxLaps: '', maxFee: '', hidePassword: false, hideFull: false, hideNoCar: false, sortStart: false };

  // "$3m" -> 3000000, "$100k" -> 100000, "$0" -> 0
  const parseMoney = (s) => {
    const m = /\$?([\d.,]+)\s*([kmb]?)/i.exec(s || '');
    if (!m) return 0;
    return parseFloat(m[1].replace(/,/g, '')) * ({ k: 1e3, m: 1e6, b: 1e9 }[m[2].toLowerCase()] || 1);
  };
  const parseLaps = (s) => +(/(\d+)\s*laps?/i.exec(s || '') || [])[1] || 0;
  // "4 h 56 m" -> 17760 seconds; "waiting" means it starts as soon as it fills, so it sorts first
  const parseStart = (s) => {
    if (/waiting/i.test(s || '')) return 0;
    const parts = [...(s || '').matchAll(/(\d+)\s*([dhms])/gi)];
    return parts.length ? parts.reduce((t, [, n, u]) => t + n * { d: 86400, h: 3600, m: 60, s: 1 }[u.toLowerCase()], 0) : Infinity;
  };
  const isFull = (s) => { const m = /(\d+)\s*\/\s*(\d+)/.exec(s || ''); return !!m && +m[1] >= +m[2]; };

  const matches = (race, f) =>
    (!f.text || race.text.includes(f.text.toLowerCase())) &&
    (f.maxLaps === '' || race.laps <= +f.maxLaps) &&
    (f.maxFee === '' || race.fee <= parseMoney(f.maxFee)) &&
    !(f.hidePassword && race.password) &&
    !(f.hideFull && race.full) &&
    !(f.hideNoCar && race.noCar);

  if (typeof document === 'undefined') {
    module.exports = { parseMoney, parseLaps, parseStart, isFull, matches };
    return;
  }

  const load = () => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { ...DEFAULTS }; } };
  const filters = load();
  const txt = (row, sel) => (row.querySelector(sel)?.textContent || '').replace(/\s+/g, ' ').trim();

  const readRace = (row) => ({
    text: [txt(row, 'li.name'), txt(row, 'li.track'), txt(row, 'li.car')].join(' ').toLowerCase(),
    laps: parseLaps(txt(row, 'li.track')),
    fee: parseMoney(txt(row, 'li.fee')),
    full: isFull(txt(row, 'li.drivers')),
    password: !!row.querySelector('li.password.protected'),
    noCar: row.classList.contains('no-suitable'),
  });

  // Reorder rows by start time, or back to Torn's order. Only touch the DOM when the order changes:
  // moving rows is a childList mutation and would re-trigger the observer forever.
  const sortRows = (list, rows) => {
    rows.forEach((row, i) => { row.dataset.trfIdx ??= i; });
    const key = (row) => (filters.sortStart ? parseStart(txt(row, 'li.startTime')) : 0);
    const sorted = [...rows].sort((a, b) => key(a) - key(b) || a.dataset.trfIdx - b.dataset.trfIdx);
    if (sorted.some((row, i) => row !== rows[i])) sorted.forEach((row) => list.insertBefore(row, list.querySelector(':scope > li.clear')));
  };

  const apply = () => {
    const list = document.querySelector('.custom-events-wrap ul.events-list');
    if (!list) return;
    sortRows(list, [...list.querySelectorAll(':scope > li:not(.clear)')]);
    const rows = list.querySelectorAll(':scope > li:not(.clear)');
    let shown = 0;
    rows.forEach((row) => {
      const ok = matches(readRace(row), filters);
      row.style.display = ok ? '' : 'none';
      shown += ok;
    });
    const count = document.getElementById('trf-count');
    const label = `${shown} / ${rows.length} races`;
    // only write on change: writing text is a childList mutation and would re-trigger the observer forever
    if (count && count.textContent !== label) count.textContent = label;
  };

  const buildBar = (list) => {
    const bar = document.createElement('div');
    bar.id = 'trf-bar';
    const input = (key, label, attrs) => `<label class="trf-field">${label} <input data-k="${key}" ${attrs}></label>`;
    const check = (key, label) => `<label class="trf-chip"><input type="checkbox" data-k="${key}">${label}</label>`;
    const tick = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="#fff" stroke-width="2.2"/></svg>');
    bar.innerHTML = `<style>
      #trf-bar{display:flex;flex-direction:column;gap:8px;padding:10px;background:linear-gradient(#3b3b3b,#2c2c2c);color:#ddd;font-size:12px;border-bottom:1px solid #1a1a1a}
      #trf-bar .trf-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px}
      #trf-bar .trf-field{display:flex;align-items:center;gap:6px}
      #trf-bar .trf-field input{box-sizing:border-box;height:26px;padding:3px 7px;background:#1e1e1e;color:#eee;border:1px solid #555;border-radius:4px;font-size:12px}
      #trf-bar .trf-field input:focus{outline:none;border-color:#8bc34a}
      #trf-bar .trf-search{flex:1 1 180px}
      #trf-bar .trf-search input{flex:1;min-width:0}
      #trf-bar .trf-chip{display:inline-flex;align-items:center;gap:7px;padding:4px 11px 4px 7px;background:#242424;border:1px solid #4a4a4a;border-radius:999px;cursor:pointer;user-select:none}
      #trf-bar .trf-chip:hover{border-color:#777}
      #trf-bar .trf-chip:has(input:checked){background:#2f3d22;border-color:#8bc34a;color:#fff}
      #trf-bar .trf-chip:has(input:focus-visible){outline:2px solid #8bc34a;outline-offset:2px}
      #trf-bar .trf-chip input{appearance:none;-webkit-appearance:none;margin:0;width:15px;height:15px;border:1px solid #777;border-radius:3px;background:#1a1a1a;cursor:pointer}
      #trf-bar .trf-chip input:checked{background:#7cb342 url("data:image/svg+xml,${tick}") center/12px no-repeat;border-color:#7cb342}
      #trf-bar #trf-count{margin-left:auto;color:#aaa}
      /* phones: search gets its own line, bigger tap targets, 16px stops iOS zooming on focus */
      @media (max-width:600px){
        #trf-bar .trf-search{flex-basis:100%}
        #trf-bar .trf-field input{height:32px;font-size:16px}
        #trf-bar .trf-chip{padding:6px 12px 6px 8px}
      }
    </style>` +
      '<div class="trf-row">' +
      input('text', 'Search', 'type="search" placeholder="name, track, car"').replace('trf-field', 'trf-field trf-search') +
      input('maxLaps', 'Max laps', 'type="number" min="1" style="width:62px"') +
      input('maxFee', 'Max fee', 'type="text" placeholder="100k" style="width:70px"') +
      '</div><div class="trf-row">' +
      check('hidePassword', 'Hide private races') +
      check('hideFull', 'Hide full') +
      check('hideNoCar', 'Hide no suitable car') +
      check('sortStart', 'Sort by start time') +
      '<span id="trf-count"></span></div>';
    bar.querySelectorAll('input').forEach((el) => {
      const k = el.dataset.k;
      if (el.type === 'checkbox') el.checked = filters[k]; else el.value = filters[k];
      el.addEventListener('input', () => {
        filters[k] = el.type === 'checkbox' ? el.checked : el.value.trim();
        localStorage.setItem(KEY, JSON.stringify(filters));
        apply();
      });
    });
    list.before(bar);
  };

  // Torn renders the list with ajax and re-renders it on tab switches, so watch the page.
  const update = () => {
    const list = document.querySelector('.custom-events-wrap ul.events-list');
    if (!list) return;
    if (!document.getElementById('trf-bar')) buildBar(list);
    apply();
  };
  new MutationObserver(update).observe(document.body, { childList: true, subtree: true });
  update();
})();
