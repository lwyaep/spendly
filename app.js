import { I18N } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { toast(T('err.storage')); return false; } };
const uid = () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c == 'x' ? r : r & 3 | 8).toString(16); });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const DEF_CATS = { groceries: '🛒', utilities: '💡', outings: '🎡', food: '☕', fuel: '⛽', transport: '🚕', health: '💊', shopping: '🛍️', other: '✨' };
const COL = ['#0a84ff', '#30d158', '#ffb340', '#ff453a', '#bf5af2', '#64d2ff', '#ff6482', '#ac8e68', '#8e8e93'];
const THEMES = { dark: ['#2b2d34', '#0f1013', '#0a84ff'], light: ['#ffffff', '#cfd6e6', '#007aff'], aurora: ['#6c3df0', '#070816', '#2de2c4'],
  sunset: ['#ff6a3d', '#150910', '#ffb347'], midnight: ['#1f4fd1', '#050b1c', '#5ea2ff'], emerald: ['#1f7a5c', '#08100e', '#34d399'],
  crimson: ['#8a1f35', '#12060a', '#ff3b5c'], nord: ['#5e81ac', '#222730', '#88c0d0'], mocha: ['#8a5a3c', '#14100d', '#e0b48a'],
  ocean: ['#0e7490', '#06202a', '#22d3ee'], gold: ['#4a3a14', '#100d05', '#fbbf24'], graphite: ['#3a3d42', '#0c0d0e', '#a3a8b3'],
  lavender: ['#ede7ff', '#cdbff5', '#7c5cff'], rose: ['#ffe4ec', '#f7b6c8', '#e11d62'], sand: ['#f6efe3', '#e2d4ba', '#b7791f'], mint: ['#e3f8ee', '#b5e6cf', '#0f9d6b'] };
const EMOJIS = ['🙂', '😎', '🧔', '👩', '👧', '👦', '🧓', '🦊', '🐼', '🦁', '🐯', '🌟'];

/* ---------- state ---------- */
const DEFLIM = { groceries: 600000, utilities: 300000, outings: 200000, food: 150000, fuel: 250000, transport: 100000, health: 0, shopping: 0, other: 0 };
const P0 = jget('prefs', {});
const S = {
  lang: P0.lang || (navigator.language.startsWith('ar') ? 'ar' : 'en'),
  theme: P0.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'),
  rate: P0.rate || 1480, disp: P0.disp || 'IQD',
  cats: P0.cats || Object.entries(DEF_CATS).map(([id, ic]) => ({ id, ic, name: '', limit: (P0.limits || DEFLIM)[id] ?? 0 })),
  presets: P0.presets || [
    { id: 'a', ic: '☕', k: 'coffee', amt: 3000, cur: 'IQD', cat: 'food' }, { id: 'b', ic: '⛽', k: 'fuel', amt: 25000, cur: 'IQD', cat: 'fuel' },
    { id: 'c', ic: '🛒', k: 'market', amt: 50000, cur: 'IQD', cat: 'groceries' }, { id: 'd', ic: '🚕', k: 'taxi', amt: 5000, cur: 'IQD', cat: 'transport' }],
  view: 'home', month: ymd(new Date()).slice(0, 7), hl: null, sync: 'local'
};
let X = jget('xp', []);
const savePrefs = () => jset('prefs', { lang: S.lang, theme: S.theme, rate: S.rate, disp: S.disp, cats: S.cats, presets: S.presets });
const saveX = () => jset('xp', X);

/* ---------- helpers ---------- */
const T = k => I18N[S.lang][k] ?? I18N.en[k] ?? k;
const loc = () => (S.lang === 'ar' ? 'ar-IQ-u-nu-latn' : 'en-US');
const nf = (n, o) => new Intl.NumberFormat(loc(), o).format(n);
const money = iqd => S.disp === 'USD' ? nf(iqd / S.rate, { style: 'currency', currency: 'USD' }) : nf(iqd, { style: 'currency', currency: 'IQD', maximumFractionDigits: 0 });
const pct = n => nf(n, { style: 'percent', maximumFractionDigits: 0 });
const health = r => r >= .9 ? 'var(--bad)' : r >= .75 ? 'var(--warn)' : 'var(--ok)';
const catById = id => S.cats.find(c => c.id === id);
const catIcon = id => catById(id)?.ic || '✨';
const catName = id => { const c = catById(id); return c ? (c.name || catName(id)) : T('c.other'); };
const limitOf = id => +catById(id)?.limit || 0;
const sum = L => L.reduce((a, e) => a + e.iqd, 0);
const list = () => X.filter(e => !e.del);
const catTotals = L => { const t = {}; L.forEach(e => e.splits.forEach(s => t[s.cat] = (t[s.cat] || 0) + s.iqd)); return t; };
const fmtDay = d => new Date(d + 'T00:00').toLocaleDateString(loc(), { day: 'numeric', month: 'short' });
const monthLabel = () => new Date(S.month + '-01T00:00').toLocaleDateString(loc(), { month: 'long', year: 'numeric' });

let toastT;
function toast(msg, undo) {
  const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span>`;
  if (undo) { const b = document.createElement('button'); b.textContent = T('toast.undo'); b.onclick = () => { undo(); el.classList.remove('show'); }; el.append(b); }
  el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), undo ? 6000 : 2400);
}

/* ---------- expenses ---------- */
const mk = o => ({ id: uid(), ts: new Date().toISOString(), del: false, rate: S.rate, ...o });
function commit() { saveX(); renderAll(); }
function removeExp(id) { X = X.filter(e => e.id !== id); commit(); }
function addPreset(p) {
  const iqd = Math.round(p.cur === 'USD' ? p.amt * S.rate : p.amt);
  const e = mk({ day: ymd(new Date()), amt: p.amt, cur: p.cur, iqd, splits: [{ cat: p.cat, iqd }], note: p.k ? T('p.' + p.k) : p.name, receipt: null });
  X.push(e); commit(); toast(T('toast.added'), () => removeExp(e.id));
}

/* ---------- render ---------- */
function row(e) {
  const multi = e.splits.length > 1, cat = e.splits[0].cat;
  return `<button class="tx" data-act="row" data-id="${e.id}"><span class="tx-ic">${multi ? '🧾' : catIcon(cat)}</span>
    <span class="tx-b"><b>${esc(e.note) || (multi ? T('add.split') : catName(cat))}</b><small>${fmtDay(e.day)}</small></span>
    <span class="tx-r"><b>${money(e.iqd)}</b><small>${e.receipt ? '📎' : ''}</small></span></button>`;
}
function paceText(all) {
  const now = new Date(), w0 = new Date(now); w0.setDate(now.getDate() - 6);
  const wk = sum(all.filter(e => e.day >= ymd(w0)));
  const key = ymd(new Date(now.getFullYear(), now.getMonth() - 1, 1)).slice(0, 7), dim = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  const lm = sum(all.filter(e => e.day.startsWith(key)));
  const head = `${T('pace.week')}: ${money(wk)}`;
  if (!lm) return `${head} · ${T('pace.none')}`;
  const d = (wk - lm / dim * 7) / (lm / dim * 7), cls = d > .15 ? 'bad' : d > 0 ? 'warn' : 'ok';
  return `${head} · ${T(d >= 0 ? 'pace.up' : 'pace.down').replace('{n}', `<b class="${cls}">${pct(Math.abs(d))}</b>`)}`;
}
function renderHome() {
  const all = list(), L = all.filter(e => e.day.startsWith(ymd(new Date()).slice(0, 7))), tot = sum(L);
  const lim = S.cats.reduce((a, c) => a + (+c.limit || 0), 0), r = lim ? tot / lim : 0, ct = catTotals(L);
  root.style.setProperty('--mood', health(r));
  const recent = [...all].sort((a, b) => a.day < b.day ? 1 : a.ts < b.ts ? 1 : -1).slice(0, 8);
  $('#view-home').innerHTML = `
  <div class="glass hero"><div class="ring-wrap"><svg viewBox="0 0 120 120" class="ring"><circle class="track" cx="60" cy="60" r="52"/>
    <circle class="bar" cx="60" cy="60" r="52" style="stroke:${health(r)};stroke-dashoffset:${326.7 * (1 - Math.min(r, 1))}"/></svg>
    <div class="ring-label"><b>${pct(r)}</b><small>${T('home.used')}</small></div></div>
    <div class="hero-info"><small>${T('home.spent')}</small><div class="big">${money(tot)}</div><div class="pace">${paceText(all)}</div></div></div>
  <h2 class="sec">${T('home.quick')}</h2>
  <div class="presets">${S.presets.map(p => `<button class="preset" data-act="preset" data-id="${p.id}"><span class="ic">${esc(p.ic)}</span><b>${esc(p.k ? T('p.' + p.k) : p.name)}</b><small>${nf(p.amt, { style: 'currency', currency: p.cur, maximumFractionDigits: p.cur === 'IQD' ? 0 : 2 })}</small></button>`).join('')}</div>
  <h2 class="sec">${T('home.budgets')}</h2>
  <div class="glass list">${S.cats.map(c => c.id).filter(k => limitOf(k) > 0).map(k => { const v = ct[k] || 0, q = v / limitOf(k);
    return `<div class="bud"><div class="bud-top"><span>${catIcon(k)} ${catName(k)}</span><span>${money(v)} / ${money(limitOf(k))}</span></div><div class="track-bar"><div style="width:${Math.min(q, 1) * 100}%;background:${health(q)}"></div></div></div>`; }).join('')}</div>
  <h2 class="sec">${T('home.recent')}</h2>
  <div class="glass list">${recent.length ? recent.map(row).join('') : `<div class="empty">${T('home.empty')}</div>`}</div>`;
}
function renderAnalytics() {
  const L = list().filter(e => e.day.startsWith(S.month)), tot = sum(L), ct = catTotals(L);
  const ents = Object.entries(ct).sort((a, b) => b[1] - a[1]);
  const R = 70, C = 2 * Math.PI * R; let off = 0;
  const segs = ents.map(([k, v], i) => { const len = v / tot * C;
    const s = `<circle cx="90" cy="90" r="${R}" fill="none" stroke="${COL[i % 9]}" stroke-width="${S.hl === k ? 26 : 18}" stroke-dasharray="${Math.max(len - 2, 0)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)" data-act="seg" data-k="${k}"/>`; off += len; return s; }).join('');
  const hl = S.hl && ct[S.hl] ? S.hl : null;
  const [y, m] = S.month.split('-').map(Number), dim = new Date(y, m, 0).getDate(), days = Array(dim).fill(0);
  L.forEach(e => days[+e.day.slice(8) - 1] += e.iqd); const mx = Math.max(...days, 1), td = ymd(new Date());
  $('#view-analytics').innerHTML = `
  <div class="month"><button data-act="month" data-d="-1">‹</button><b>${monthLabel()}</b><button data-act="month" data-d="1">›</button></div>
  ${L.length ? `<div class="glass chart"><svg viewBox="0 0 180 180" class="donut">${segs}
    <text class="t1" x="90" y="88">${hl ? catIcon(hl) + ' ' + catName(hl) : T('an.total')}</text><text x="90" y="108">${money(hl ? ct[hl] : tot)}</text></svg>
    <div class="legend">${ents.map(([k, v], i) => `<button data-act="seg" data-k="${k}"><i style="background:${COL[i % 9]}"></i><span>${catIcon(k)} ${catName(k)}</span><em>${pct(v / tot)}</em></button>`).join('')}</div></div>
  <h2 class="sec">${T('an.daily')}</h2>
  <div class="glass"><svg class="bars" viewBox="0 0 ${dim * 12} 70" preserveAspectRatio="none">${days.map((v, i) => `<rect x="${i * 12 + 1}" y="${70 - v / mx * 68}" width="10" height="${Math.max(v / mx * 68, v ? 2 : 0)}" rx="3" class="${S.month + '-' + String(i + 1).padStart(2, '0') === td ? 'today' : ''}"/>`).join('')}</svg></div>
  <div class="btns"><button class="btn ghost" data-act="csv">${T('an.csv')}</button><button class="btn ghost" data-act="pdf">${T('an.pdf')}</button></div>`
  : `<div class="glass empty">${T('an.none')}</div>`}`;
}
function renderSettings() {
  $('#view-settings').innerHTML = `
  <h2 class="sec">${T('set.language')}</h2><div class="glass pad"><div class="seg"><button class="${S.lang === 'en' ? 'on' : ''}" data-act="lang" data-v="en">English</button><button class="${S.lang === 'ar' ? 'on' : ''}" data-act="lang" data-v="ar">العربية</button></div></div>
  <h2 class="sec">${T('set.theme')}</h2><div class="glass pad"><div class="themes">${Object.entries(THEMES).map(([k, [a, b, c]]) => `<button class="thm ${S.theme === k ? 'on' : ''}" data-act="theme" data-v="${k}"><span class="thm-pv" style="background:linear-gradient(135deg,${a},${b})"><i style="background:${c}"></i><i style="background:${c};opacity:.45"></i></span><b>${T('th.' + k)}</b></button>`).join('')}</div></div>
  <h2 class="sec">${T('set.currency')}</h2><div class="glass pad"><div class="seg" style="margin-bottom:12px">${['IQD', 'USD'].map(c => `<button class="${S.disp === c ? 'on' : ''}" data-act="disp" data-v="${c}">${c}</button>`).join('')}</div>
    <label class="rate">1 USD = <input data-chg="rate" type="number" inputmode="numeric" min="1" value="${S.rate}"> IQD</label></div>
  <h2 class="sec">${T('set.budgets')}</h2><div class="glass pad">${S.cats.map(c => `<div class="brow cat"><input class="in ic" maxlength="2" data-chg="cic" data-id="${esc(c.id)}" value="${esc(c.ic)}"><input class="in nm" data-chg="cname" data-id="${esc(c.id)}" value="${esc(catName(c.id))}"><input class="in" type="number" inputmode="numeric" min="0" data-chg="limit" data-id="${esc(c.id)}" value="${c.limit || 0}">${S.cats.length > 1 ? `<button data-act="delcat" data-id="${esc(c.id)}">✕</button>` : ''}</div>`).join('')}
    <div class="lbl">${T('set.cadd')}</div><div class="two"><input class="in" id="ci" maxlength="2" placeholder="🏷️" style="max-width:64px"><input class="in" id="cn" placeholder="${T('set.pname')}"><input class="in" id="cl" type="number" inputmode="numeric" placeholder="${T('set.limit')}"></div>
    <div class="btns"><button class="btn" data-act="addcat">${T('set.cadd')}</button></div></div>
  <h2 class="sec">${T('set.presets')}</h2><div class="glass pad">${S.presets.map(p => `<div class="brow"><span>${esc(p.ic)} ${esc(p.k ? T('p.' + p.k) : p.name)} · ${p.amt} ${p.cur}</span><button data-act="delpreset" data-id="${p.id}">✕</button></div>`).join('')}
    <div class="lbl">${T('set.padd')}</div>
    <div class="two"><input class="in" id="pi" maxlength="2" placeholder="😀" style="max-width:64px"><input class="in" id="pn" placeholder="${T('set.pname')}"></div>
    <div class="two" style="margin-top:8px"><input class="in" id="pa" type="number" inputmode="decimal" placeholder="${T('set.amount')}">
      <select class="in" id="pc"><option>IQD</option><option>USD</option></select><select class="in" id="pk">${S.cats.map(c => c.id).map(k => `<option value="${k}">${catIcon(k)} ${catName(k)}</option>`).join('')}</select></div>
    <div class="btns"><button class="btn" data-act="addpreset">${T('set.padd')}</button></div></div>
  <h2 class="sec">${T('set.backup')}</h2><div class="glass pad"><p class="note">${T('set.backup.d')}</p><div class="btns"><button class="btn ghost" data-act="backup">${T('bk.export')}</button><button class="btn ghost" data-act="restore">${T('bk.import')}</button></div></div>`;
}
function renderAll() {
  $('#title').textContent = T('nav.' + S.view);
  const busy = v => document.activeElement?.closest('#view-' + v) && document.activeElement.matches('input,select');
  renderHome(); renderAnalytics();
  if (!busy('settings')) renderSettings();
  paint();
}
function paint() {
  $('#syncPill').className = 'pill local'; $('#syncText').textContent = T('sync.local');
}
function applyLang() {
  root.lang = S.lang; root.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-i18n]').forEach(el => el.textContent = T(el.dataset.i18n)); renderAll();
}
function applyTheme() {
  root.dataset.theme = S.theme;
  requestAnimationFrame(() => $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg2').trim());
}

/* ---------- add / edit sheet ---------- */
let F = null;
const catOpts = sel => S.cats.map(c => c.id).map(k => `<option value="${k}" ${k === sel ? 'selected' : ''}>${catIcon(k)} ${catName(k)}</option>`).join('');
const formTotal = () => F.split ? F.lines.reduce((a, l) => a + (+l.amt || 0), 0) : +F.amt || 0;
const eqText = () => { const v = formTotal(); return v && F.cur === 'USD' ? '≈ ' + nf(v * S.rate, { style: 'currency', currency: 'IQD', maximumFractionDigits: 0 }) : ''; };
function openSheet(id, p) {
  const e = id && X.find(x => x.id === id);
  F = e ? { id: e.id, cur: e.cur, day: e.day, note: e.note || '', receipt: e.receipt || null, split: e.splits.length > 1,
      cat: e.splits[0].cat, amt: e.amt, lines: e.splits.map(s => ({ cat: s.cat, amt: e.cur === 'USD' ? +(s.iqd / (e.rate || S.rate)).toFixed(2) : s.iqd })) }
    : { cur: 'IQD', day: ymd(new Date()), note: '', receipt: null, split: false, cat: 'food', amt: '', lines: [{ cat: 'food', amt: '' }, { cat: 'groceries', amt: '' }] };
  if (p) Object.assign(F, { cur: p.cur, amt: p.amt, cat: catById(p.cat) ? p.cat : S.cats[0].id, note: p.k ? T('p.' + p.k) : p.name });
  if (!catById(F.cat)) F.cat = S.cats[0].id;
  $('#sheetBg').hidden = false; drawSheet();
}
function drawSheet() {
  $('#sheet').innerHTML = `<div class="grab"></div><h2>${T(F.id ? 'edit.title' : 'add.title')}</h2>
  <div class="amtbox"><input id="fAmt" data-inp="amt" inputmode="decimal" placeholder="0" value="${F.split ? formTotal() || '' : F.amt}" ${F.split ? 'disabled' : ''}>
    <div class="seg">${['IQD', 'USD'].map(c => `<button class="${F.cur === c ? 'on' : ''}" data-act="cur" data-v="${c}">${c}</button>`).join('')}</div></div>
  <div class="equiv" id="fEq">${eqText()}</div>
  <label class="lbl">${T('add.cat')}</label>
  ${F.split ? F.lines.map((l, i) => `<div class="line"><select class="in" data-inp="lcat" data-i="${i}">${catOpts(l.cat)}</select><input class="in" inputmode="decimal" data-inp="lamt" data-i="${i}" value="${l.amt}" placeholder="0"><button data-act="rmline" data-i="${i}">✕</button></div>`).join('') +
      `<button class="chip" data-act="addline">+ ${T('add.line')}</button>`
    : `<div class="chips">${S.cats.map(c => c.id).map(k => `<button class="chip ${F.cat === k ? 'on' : ''}" data-act="fcat" data-v="${k}">${catIcon(k)} ${catName(k)}</button>`).join('')}</div>`}
  <div style="margin-top:10px"><button class="chip ${F.split ? 'on' : ''}" data-act="split">🧾 ${T('add.split')}</button></div>
  <label class="lbl">${T('add.note')}</label><input class="in" data-inp="note" value="${esc(F.note)}">
  <div class="two"><div><label class="lbl">${T('add.date')}</label><input class="in" type="date" data-inp="day" value="${F.day}"></div>
    <div><label class="lbl">&nbsp;</label><button class="chip" style="width:100%;padding:12px" data-act="${F.receipt ? 'rmphoto' : 'photo'}">${F.receipt ? '✕ ' + T('add.photorm') : '📎 ' + T('add.photo')}</button></div></div>
  ${F.receipt ? `<img class="thumb" src="${F.receipt}" alt="">` : ''}
  <div class="btns">${F.id ? `<button class="btn danger" data-act="fdel">${T('add.delete')}</button>` : ''}<button class="btn" data-act="fsave">${T('add.save')}</button></div>`;
}
function closeSheet() { $('#sheetBg').hidden = true; F = null; }
function saveSheet() {
  const toI = v => Math.round(F.cur === 'USD' ? v * S.rate : v);
  const splits = F.split ? F.lines.map(l => ({ cat: l.cat, iqd: toI(+l.amt || 0) })).filter(s => s.iqd > 0)
    : (toI(+F.amt || 0) > 0 ? [{ cat: F.cat, iqd: toI(+F.amt) }] : []);
  if (!splits.length) return toast(T('err.amount'));
  const base = { day: F.day || ymd(new Date()), amt: formTotal(), cur: F.cur, iqd: sum(splits), splits, note: F.note.trim(), receipt: F.receipt, rate: S.rate, ts: new Date().toISOString() };
  const i = F.id ? X.findIndex(x => x.id === F.id) : -1;
  if (i >= 0) X[i] = { ...X[i], ...base }; else X.push(mk(base));
  closeSheet(); commit(); toast(T('toast.saved'));
}
function readPhoto(file) {
  return new Promise(res => { const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 560 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', .6)); };
    img.src = u; });
}

/* ---------- export ---------- */
function csv() {
  const rows = [['date', 'category', 'note', 'amount_iqd', 'amount', 'currency']];
  list().filter(e => e.day.startsWith(S.month)).sort((a, b) => a.day < b.day ? -1 : 1).forEach(e =>
    rows.push([e.day, e.splits.map(s => s.cat).join('+'), e.note, e.iqd, e.amt, e.cur]));
  const txt = '\ufeff' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' }));
  a.download = `spendly-${S.month}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function pdf() {
  const L = list().filter(e => e.day.startsWith(S.month)).sort((a, b) => a.day < b.day ? -1 : 1), tot = sum(L), ct = catTotals(L);
  if (!L.length) return toast(T('an.none'));
  const h = `<html dir="${root.dir}" lang="${S.lang}"><head><meta charset="utf-8"><style>body{font:14px system-ui,Tahoma,sans-serif;padding:32px;color:#111}h1{margin:0 0 4px}table{width:100%;border-collapse:collapse;margin:16px 0}td{padding:7px 6px;border-bottom:1px solid #ddd}.r{text-align:end}</style></head><body>
    <h1>Spendly · ${T('an.report')}</h1><p>${monthLabel()}</p><h2>${money(tot)}</h2>
    <table>${Object.entries(ct).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<tr><td>${catIcon(k)} ${catName(k)}</td><td class="r">${money(v)}</td><td class="r">${pct(v / tot)}</td></tr>`).join('')}</table>
    <table>${L.map(e => `<tr><td>${e.day}</td><td>${esc(e.note) || e.splits.map(s => catName(s.cat)).join(' + ')}</td><td class="r">${money(e.iqd)}</td></tr>`).join('')}</table></body></html>`;
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0'; document.body.append(f);
  f.contentDocument.write(h); f.contentDocument.close();
  setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 3000); }, 300);
}

/* ---------- backup ---------- */
function backup() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ v: 1, prefs: JSON.parse(localStorage.getItem('prefs') || '{}'), x: X })], { type: 'application/json' }));
  a.download = 'spendly-backup-' + ymd(new Date()) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
async function restoreFile(f) {
  try {
    const d = JSON.parse(await f.text()); if (!Array.isArray(d.x)) throw 0;
    const m = new Map(X.map(e => [e.id, e]));
    d.x.forEach(e => { const l = m.get(e.id); if (!l || new Date(e.ts) > new Date(l.ts)) m.set(e.id, e); });
    X = [...m.values()];
    const p = d.prefs || {};
    if (p.cats) S.cats = p.cats; else if (p.limits) S.cats.forEach(c => { c.limit = p.limits[c.id] ?? c.limit; }); if (p.presets) S.presets = p.presets; if (p.rate) S.rate = p.rate;
    savePrefs(); saveX(); renderAll(); toast(T('bk.done'));
  } catch { toast(T('bk.bad')); }
}

/* ---------- actions ---------- */
const A = {
  nav(el) { S.view = el.dataset.view; $$('.dock-btn').forEach(b => b.classList.toggle('active', b === el));
    $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + S.view)); renderAll(); },
  add() { openSheet(); },
  row(el) { openSheet(el.dataset.id); },
  preset(el) { const p = S.presets.find(x => x.id === el.dataset.id); if (p) openSheet(null, p); },
  lang(el) { S.lang = el.dataset.v; savePrefs(); applyLang(); },
  theme(el) { S.theme = el.dataset.v; savePrefs(); applyTheme(); renderSettings(); },
  disp(el) { S.disp = el.dataset.v; savePrefs(); renderAll(); },
  month(el) { const [y, m] = S.month.split('-').map(Number); S.month = ymd(new Date(y, m - 1 + +el.dataset.d, 1)).slice(0, 7); S.hl = null; renderAnalytics(); },
  seg(el) { S.hl = S.hl === el.dataset.k ? null : el.dataset.k; renderAnalytics(); },
  csv, pdf, backup, restore() { $('#restoreIn').click(); },
  addcat() { const n = $('#cn').value.trim(); if (!n) return toast(T('err.amount'));
    S.cats.push({ id: uid(), ic: $('#ci').value.trim() || '🏷️', name: n, limit: Math.max(0, +$('#cl').value || 0) }); savePrefs(); renderAll(); },
  delcat(el) { if (S.cats.length > 1) { S.cats = S.cats.filter(c => c.id !== el.dataset.id); savePrefs(); renderAll(); } },
  delpreset(el) { S.presets = S.presets.filter(p => p.id !== el.dataset.id); savePrefs(); renderAll(); },
  addpreset() { const n = $('#pn').value.trim(), a = +$('#pa').value; if (!n || !a) return toast(T('err.amount'));
    S.presets.push({ id: uid(), ic: $('#pi').value.trim() || '💸', name: n, amt: a, cur: $('#pc').value, cat: $('#pk').value }); savePrefs(); renderAll(); },
  /* sheet */
  close: closeSheet, fsave: saveSheet,
  fdel() { const id = F.id; closeSheet(); removeExp(id); toast(T('toast.deleted')); },
  cur(el) { const to = el.dataset.v; if (to === F.cur) return; const k = to === 'USD' ? 1 / S.rate : S.rate, r = v => v === '' ? '' : (to === 'USD' ? +(v * k).toFixed(2) : Math.round(v * k));
    F.amt = r(F.amt); F.lines.forEach(l => l.amt = r(l.amt)); F.cur = to; drawSheet(); },
  fcat(el) { F.cat = el.dataset.v; drawSheet(); },
  split() { F.split = !F.split; if (F.split && F.amt) F.lines[0].amt = F.amt; drawSheet(); },
  addline() { F.lines.push({ cat: 'other', amt: '' }); drawSheet(); },
  rmline(el) { if (F.lines.length > 1) F.lines.splice(+el.dataset.i, 1); drawSheet(); },
  photo() { $('#photoIn').click(); }, rmphoto() { F.receipt = null; drawSheet(); }
};
const C = {
  rate(el) { S.rate = +el.value > 0 ? +el.value : 1480; savePrefs(); renderAll(); },
  limit(el) { const c = catById(el.dataset.id); if (c) c.limit = Math.max(0, +el.value || 0); savePrefs(); renderHome(); },
  cname(el) { const c = catById(el.dataset.id); if (c) c.name = el.value.trim(); savePrefs(); renderAll(); },
  cic(el) { const c = catById(el.dataset.id); if (c) c.ic = el.value.trim() || '✨'; savePrefs(); renderAll(); }
};
document.addEventListener('click', e => {
  if (e.target.id === 'sheetBg') return closeSheet();
  const el = e.target.closest('[data-act]'); if (el) A[el.dataset.act]?.(el, e);
});
document.addEventListener('change', e => { const el = e.target.closest('[data-chg]'); if (el) C[el.dataset.chg]?.(el); });
document.addEventListener('input', e => {
  const el = e.target.closest('[data-inp]'); if (!el || !F) return; const v = el.value, i = +el.dataset.i;
  ({ amt() { F.amt = v; }, note() { F.note = v; }, day() { F.day = v; }, lcat() { F.lines[i].cat = v; }, lamt() { F.lines[i].amt = v; $('#fAmt').value = formTotal() || ''; } })[el.dataset.inp]?.();
  $('#fEq').textContent = eqText();
});
$('#photoIn').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (f && F) { F.receipt = await readPhoto(f); drawSheet(); } });
$('#restoreIn').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) restoreFile(f); });

/* ---------- boot ---------- */
const intro = $('#intro');
const endIntro = () => { intro.classList.add('out'); setTimeout(() => intro.remove(), 800); };
if (sessionStorage.getItem('intro') || matchMedia('(prefers-reduced-motion: reduce)').matches) intro.remove();
else { sessionStorage.setItem('intro', 1); setTimeout(endIntro, 3300); intro.onclick = endIntro; }
applyTheme(); applyLang();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
