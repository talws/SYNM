// ==UserScript==
// @name         SYNM filler
// @namespace    https://github.com/talws/synm-pipeline
// @version      0.1.0
// @description  Lists the pipeline's pending SYNM items on the Creatives Unite Contribute page and fills the form from one item. A person checks every field and clicks Submit.
// @match        https://creativesunite.eu/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_setClipboard
// @connect      talws.github.io
// @updateURL    https://raw.githubusercontent.com/talws/synm-pipeline/main/userscript/synm-filler.user.js
// @downloadURL  https://raw.githubusercontent.com/talws/synm-pipeline/main/userscript/synm-filler.user.js
// ==/UserScript==

/*
 * Rules (brief D6): a human checks each item and clicks Submit; no stored passwords; no CAPTCHA solving;
 * file uploads stay manual. This script never submits, never logs in and never touches a file input.
 *
 * STATUS: the Contribute form has not been mapped yet (it needs a logged-in account). Until it is:
 *   - categorical fields (why money, who, phase, country, sector, activity, keywords) are filled by matching
 *     the option's visible label to SYNM's public filter labels, which is likely to work as-is;
 *   - text fields are found by their label text (title, organiser, deadline, link...). Check them.
 *   - "Map this form" copies a description of every field on the page; paste it into an issue or into
 *     FIELD_MAP below to make filling exact.
 */
(function () {
  'use strict';

  const ITEMS_URL = 'https://talws.github.io/synm-pipeline/items.json';

  // item field -> CSS selector on the Contribute form. null = find by label text (see GUESS).
  const FIELD_MAP = {
    title: null, organizer: null, summary: null, url: null, apply_url: null, deadline: null, opens: null,
    location: null, amount_eur: null, amount_note: null,
  };
  const GUESS = {
    title: /title|name of (the )?(call|opportunit)/i,
    organizer: /organi[sz]er|organi[sz]ation|provider|institution/i,
    summary: /description|summary|about/i,
    url: /website|more info|url|link/i,
    apply_url: /appl(y|ication).*(link|url)|how to apply/i,
    deadline: /deadline|closing|end date/i,
    opens: /open(ing)? date|start date/i,
    location: /location|city|venue/i,
    amount_eur: /amount|budget|financ/i,
    amount_note: /funding details|financial details|remuneration/i,
  };
  // the long labels SYNM shows for the short labels in items.json (from extract/labels.json)
  const DISPLAY = {
    'Structural operations': 'To finance my structural operations', 'Project': 'To realise a project',
    'Research and development': 'To research and develop new ideas',
    'Bridging a funding gap': 'To bridge a period when I have to wait for money',
    'Long-term investment': 'To make a long-term investment', 'Mobility': 'For mobility purposes',
    'Skills development': 'To develop skills', 'Self-employed': 'A self-employed person',
    'For-profit': 'A for-profit organisation', 'Non-profit': 'A non-profit organisation',
    'Growing': 'A growing organisation', 'Established': 'An established organisation',
  };
  const MULTI = ['why_money', 'who', 'phase', 'country', 'sector', 'activity_type', 'keywords'];

  const norm = s => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const done = () => GM_getValue('synm_done', {});

  function labelOf(el) {
    if (el.id) {
      const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (l) return l.textContent.trim();
    }
    const p = el.closest('label');
    if (p) return p.textContent.trim();
    const g = el.closest('.form-group, .mb-3, div');
    const l2 = g && g.querySelector('label');
    return (l2 ? l2.textContent : el.placeholder || el.name || '').trim();
  }

  function formFields() {
    return [...document.querySelectorAll('form input, form textarea, form select')]
      .filter(el => !['hidden', 'submit', 'button', 'password', 'file'].includes(el.type));
  }

  function setValue(el, v) {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype :
      el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.style.outline = '2px solid #f59e0b';
  }

  function fill(item) {
    const fields = formFields();
    const report = [];
    for (const [key, sel] of Object.entries(FIELD_MAP)) {
      let v = item[key];
      if (v === null || v === undefined || v === '') continue;
      let el = sel ? document.querySelector(sel) : fields.find(f => ['text', 'textarea', 'url', 'date', 'number', 'email', 'select-one'].includes(f.type || f.tagName.toLowerCase()) && GUESS[key].test(labelOf(f)) && !f.value);
      if (!el) { report.push(`not found: ${key}`); continue; }
      if (el.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) { report.push(`check date: ${key}`); continue; }
      if (el.type === 'range' || el.type === 'number') v = Math.min(Number(v) || 0, Number(el.max) || 30000);
      setValue(el, String(v));
    }
    // categorical: tick the boxes whose label matches a SYNM label in the item
    const boxes = fields.filter(f => f.type === 'checkbox' || f.type === 'radio');
    const selects = fields.filter(f => f.tagName === 'SELECT');
    for (const key of MULTI) {
      for (const raw of String(item[key] || '').split(';').map(s => s.trim()).filter(Boolean)) {
        const want = [norm(raw), norm(DISPLAY[raw])];
        const box = boxes.find(b => want.includes(norm(labelOf(b))));
        if (box) { if (!box.checked) box.click(); box.parentElement.style.outline = '2px solid #f59e0b'; continue; }
        const s = selects.find(sel => [...sel.options].some(o => want.includes(norm(o.textContent))));
        if (s) { const o = [...s.options].find(o => want.includes(norm(o.textContent))); setValue(s, o.value); continue; }
        report.push(`no option for ${key}: ${raw}`);
      }
    }
    return report;
  }

  function mapForm() {
    const desc = formFields().map(f => ({
      tag: f.tagName.toLowerCase(), type: f.type, name: f.name, id: f.id, label: labelOf(f).slice(0, 80),
      required: f.required, options: f.tagName === 'SELECT' ? [...f.options].map(o => o.textContent.trim()) : undefined,
    }));
    GM_setClipboard(JSON.stringify({ page: location.pathname, fields: desc }, null, 1));
    alert(`Copied a description of ${desc.length} form fields. Paste it into an issue on the repository.`);
  }

  function panel(items) {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;right:12px;bottom:12px;width:340px;max-height:60vh;overflow:auto;z-index:99999;' +
      'background:#fff;border:1px solid #d6d3d1;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.15);font:13px Arial,sans-serif;color:#1c1917;';
    const d = done();
    const pending = items.filter(i => !d[i.id]);
    box.innerHTML = `<div style="padding:8px 10px;background:#f5f5f4;display:flex;justify-content:space-between;align-items:center;">
      <b>SYNM items: ${pending.length} pending</b>
      <span><button data-a="map" title="Copy a description of this form">Map this form</button>
      <button data-a="hide">×</button></span></div><div data-list></div>
      <div style="padding:6px 10px;color:#78716c;font-size:11px;">Filling never submits. Check every field, add files by hand, then click Submit.</div>`;
    const list = box.querySelector('[data-list]');
    for (const it of pending) {
      const row = document.createElement('div');
      row.style.cssText = 'padding:8px 10px;border-top:1px solid #e7e5e4;';
      row.innerHTML = `<div style="font-weight:bold;"></div><div style="color:#57534e;"></div>
        <div style="margin-top:4px;"><button data-a="fill">Fill form</button> <button data-a="done">Mark posted</button>
        <a target="_blank" rel="noopener">source</a></div><div data-msg style="color:#b45309;"></div>`;
      row.children[0].textContent = it.title;
      row.children[1].textContent = `${it.status} · deadline ${it.deadline || 'not found'}${it.flags ? ' · CHECK: ' + it.flags : ''}`;
      row.querySelector('a').href = it.url;
      row.querySelector('[data-a=fill]').onclick = () => {
        const r = fill(it);
        row.querySelector('[data-msg]').textContent = r.length ? r.join('; ') : 'Filled. Check every field.';
      };
      row.querySelector('[data-a=done]').onclick = () => {
        const all = done(); all[it.id] = new Date().toISOString(); GM_setValue('synm_done', all); row.remove();
      };
      list.appendChild(row);
    }
    box.querySelector('[data-a=map]').onclick = mapForm;
    box.querySelector('[data-a=hide]').onclick = () => box.remove();
    document.body.appendChild(box);
  }

  // Show only on a page with a real form (the Contribute page), never on the login page.
  if (/login|register/i.test(location.pathname) || formFields().length < 5) return;
  GM_xmlhttpRequest({
    method: 'GET', url: ITEMS_URL + '?t=' + Date.now(),
    onload: r => { try { panel(JSON.parse(r.responseText)); } catch (e) { console.warn('SYNM filler: items.json unreadable', e); } },
    onerror: e => console.warn('SYNM filler: could not load items.json', e),
  });
})();
