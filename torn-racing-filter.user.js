// ==UserScript==
// @name         Torn Racing Filter
// @namespace    https://github.com/anthonyyey/torn-racing-filter
// @version      0.1.0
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
  const DEFAULTS = { text: '', maxLaps: '', maxFee: '', hidePassword: false, hideFull: false, hideNoCar: false };

  // "$3m" -> 3000000, "$100k" -> 100000, "$0" -> 0
  const parseMoney = (s) => {
    const m = /\$?([\d.,]+)\s*([kmb]?)/i.exec(s || '');
    if (!m) return 0;
    return parseFloat(m[1].replace(/,/g, '')) * ({ k: 1e3, m: 1e6, b: 1e9 }[m[2].toLowerCase()] || 1);
  };
  const parseLaps = (s) => +(/(\d+)\s*laps?/i.exec(s || '') || [])[1] || 0;
  const isFull = (s) => { const m = /(\d+)\s*\/\s*(\d+)/.exec(s || ''); return !!m && +m[1] >= +m[2]; };

  const matches = (race, f) =>
    (!f.text || race.text.includes(f.text.toLowerCase())) &&
    (f.maxLaps === '' || race.laps <= +f.maxLaps) &&
    (f.maxFee === '' || race.fee <= parseMoney(f.maxFee)) &&
    !(f.hidePassword && race.password) &&
    !(f.hideFull && race.full) &&
    !(f.hideNoCar && race.noCar);

  if (typeof document === 'undefined') {
    module.exports = { parseMoney, parseLaps, isFull, matches };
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

  const apply = () => {
    const rows = document.querySelectorAll('.custom-events-wrap ul.events-list > li:not(.clear)');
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
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;padding:8px 10px;background:#333;color:#ddd;font-size:12px;border-bottom:1px solid #222';
    const input = (key, label, attrs) => `<label>${label} <input data-k="${key}" ${attrs}></label>`;
    const check = (key, label) => `<label><input type="checkbox" data-k="${key}"> ${label}</label>`;
    bar.innerHTML =
      '<style>#trf-bar input:not([type=checkbox]){background:#222;color:#ddd;border:1px solid #555;padding:2px 4px}</style>' +
      input('text', 'Search', 'type="search" placeholder="name, track, car" size="16"') +
      input('maxLaps', 'Max laps', 'type="number" min="1" style="width:50px"') +
      input('maxFee', 'Max fee', 'type="text" placeholder="e.g. 100k" size="6"') +
      check('hidePassword', 'Hide password') +
      check('hideFull', 'Hide full') +
      check('hideNoCar', 'Hide no suitable car') +
      '<span id="trf-count" style="margin-left:auto"></span>';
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
