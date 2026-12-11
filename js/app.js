import { I18N } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { toast(T('err.storage')); return false; } };
const uid = () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c == 'x' ? r : r & 3 | 8).toString(16); });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const buzz = () => navigator.vibrate?.(8);

const DEF_CATS = { groceries: '🛒', utilities: '💡', outings: '🎡', food: '☕', transport: '🚕', health: '💊', shopping: '🛍️', other: '✨' };
const SUBS = { en: [['fuel', '⛽', 'Fuel'], ['wash', '🧼', 'Car Wash'], ['maint', '🔧', 'Maintenance'], ['park', '🅿️', 'Parking']], ar: [['fuel', '⛽', 'وقود'], ['wash', '🧼', 'غسيل السيارة'], ['maint', '🔧', 'صيانة'], ['park', '🅿️', 'موقف']] };
const mkCar = lang => ({ id: 'car', ic: '🚗', name: '', limit: 0, subs: SUBS[lang].map(([id, ic, name]) => ({ id, ic, name })) });
const DEFLIM = { groceries: 600000, utilities: 300000, outings: 200000, food: 150000, transport: 100000, health: 0, shopping: 0, other: 0 };
const COL = ['#0a84ff', '#30d158', '#ffb340', '#ff453a', '#bf5af2', '#64d2ff', '#ff6482', '#ac8e68', '#8e8e93'];
const THEMES = {
  dark: ['#2b2d34', '#0f1013', '#0a84ff'], light: ['#ffffff', '#cfd6e6', '#007aff'], aurora: ['#6c3df0', '#070816', '#2de2c4'],
  sunset: ['#ff6a3d', '#150910', '#ffb347'], midnight: ['#1f4fd1', '#050b1c', '#5ea2ff'], emerald: ['#1f7a5c', '#08100e', '#34d399'],
  crimson: ['#8a1f35', '#12060a', '#ff3b5c'], nord: ['#5e81ac', '#222730', '#88c0d0'], mocha: ['#8a5a3c', '#14100d', '#e0b48a'],
  ocean: ['#0e7490', '#06202a', '#22d3ee'], gold: ['#4a3a14', '#100d05', '#fbbf24'], graphite: ['#3a3d42', '#0c0d0e', '#a3a8b3'],
  forest: ['#2f8f4e', '#07100a', '#4ade80'], indigo: ['#4f46e5', '#090820', '#818cf8'], copper: ['#b45f2b', '#140a05', '#f08a4b'],
  coral: ['#e5484d', '#160709', '#ff6b6b'], plum: ['#9333ea', '#12061a', '#d946ef'],
  lavender: ['#ede7ff', '#cdbff5', '#7c5cff'], rose: ['#ffe4ec', '#f7b6c8', '#e11d62'], sand: ['#f6efe3', '#e2d4ba', '#b7791f'],
  mint: ['#e3f8ee', '#b5e6cf', '#0f9d6b'], arctic: ['#e8f4fb', '#bfdcef', '#0284c7'], peach: ['#fff0e6', '#fbc9a9', '#ea580c'], pearl: ['#f4f4f6', '#d6d8de', '#334155']
};

/* ---------- state ---------- */
const P0 = jget('prefs', {});
const S = {
  lang: P0.lang || (navigator.language.startsWith('ar') ? 'ar' : 'en'),
  theme: P0.theme && THEMES[P0.theme] ? P0.theme : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'),
  rate: P0.rate || 1480, disp: P0.disp || 'IQD', period: P0.period || { start: '', carry: 0 }, autoYear: !!P0.autoYear,
  cats: P0.cats || (() => { const a = Object.entries(DEF_CATS).map(([id, ic]) => ({ id, ic, name: '', limit: (P0.limits || DEFLIM)[id] ?? 0 })); a.splice(4, 0, { ...mkCar(P0.lang || (navigator.language.startsWith('ar') ? 'ar' : 'en')), limit: 250000 }); return a; })(),
  htab: 'pay', shownS: 0, wday: 6, wk: [], openCat: null, achart: 'cats', shownT: 0, dfilter: 'all', q: '', sel: false, picked: new Set(), hlimit: 60, view: 'home', month: ymd(new Date()).slice(0, 7), hl: null, day: null, shown: 0
};
let X = jget('xp', []).map(({ receipt, ...e }) => e);
let D = jget('debts', []);
const saveD = () => jset('debts', D);
let W = jget('inc', []);
const saveW = () => jset('inc', W);
const savePrefs = () => jset('prefs', { lang: S.lang, theme: S.theme, rate: S.rate, disp: S.disp, cats: S.cats, carDone: true, period: S.period, autoYear: S.autoYear });
const saveX = () => jset('xp', X);
if (P0.cats && !P0.carDone && !S.cats.some(c => c.id === 'car')) { S.cats.splice(Math.min(4, S.cats.length), 0, mkCar(S.lang)); savePrefs(); }

/* ---------- helpers ---------- */
const T = k => I18N[S.lang][k] ?? I18N.en[k] ?? k;
const loc = () => (S.lang === 'ar' ? 'ar-IQ-u-nu-latn' : 'en-US');
const nf = (n, o) => new Intl.NumberFormat(loc(), o).format(n);
const iso = s => '\u2066' + s + '\u2069';
const money = v => iso(S.disp === 'USD' ? nf(v / S.rate, { style: 'currency', currency: 'USD' }) : nf(Math.round(v)) + ' ' + T('cur.IQD'));
const heroFmt = v => S.disp === 'USD' ? iso(nf(v / S.rate, { style: 'currency', currency: 'USD' })) : iso(nf(Math.round(v))) + `<small class="u">${T('cur.IQD')}</small>`;
const comp = v => nf(S.disp === 'USD' ? v / S.rate : v, { notation: 'compact', maximumFractionDigits: 1 });
const pct = n => nf(n, { style: 'percent', maximumFractionDigits: 0 });
const health = r => r >= .9 ? 'var(--bad)' : r >= .75 ? 'var(--warn)' : 'var(--ok)';
const catById = id => S.cats.find(c => c.id === id);
const catIcon = id => catById(id)?.ic || '✨';
const catName = id => { const c = catById(id); return c ? (c.name || T('c.' + id)) : T('c.other'); };
const limitOf = id => +catById(id)?.limit || 0;
const subOf = sp => sp.sub ? catById(sp.cat)?.subs?.find(x => x.id === sp.sub) : null;
const spLabel = sp => catName(sp.cat) + (subOf(sp) ? ' · ' + subOf(sp).name : '');
const spIcon = sp => subOf(sp)?.ic || catIcon(sp.cat);
const greet = () => { const h = new Date().getHours(); return T(h < 5 ? 'gr.night' : h < 12 ? 'gr.morning' : h < 18 ? 'gr.afternoon' : 'gr.evening'); };
const periodStart = () => {
  const jan = ymd(new Date(new Date().getFullYear(), 0, 1)), { start, carry } = S.period;
  return S.autoYear && (!start || start < jan) ? { start: jan, carry: 0 } : { start, carry };
};
const balAt = date => { const p = periodStart(), f = e => e.day >= p.start && e.day < date; return p.carry + W.filter(f).reduce((a, e) => a + e.iqd, 0) - sum(list().filter(f)); };
const balance = () => { const p = periodStart(); return { p, bal: balAt('9999-12-31'), inc: W.filter(e => e.day >= p.start).reduce((a, e) => a + e.iqd, 0) }; };
const sum = L => L.reduce((a, e) => a + e.iqd, 0);
const list = () => X.filter(e => !e.del);
const catTotals = L => { const t = {}; L.forEach(e => e.splits.forEach(s => t[s.cat] = (t[s.cat] || 0) + s.iqd)); return t; };
const fmtDay = d => iso(d.replace(/-/g, '/'));
const monthLabel = () => iso(S.month.replace('-', '/'));
const byDayDesc = (a, b) => a.day < b.day ? 1 : a.day > b.day ? -1 : a.ts < b.ts ? 1 : -1;
const trunc = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;

let toastT;
function toast(msg, undo) {
  const el = $('#toast'); el.textContent = msg;
  if (undo) { const b = document.createElement('button'); b.textContent = T('toast.undo'); b.onclick = () => { undo(); el.classList.remove('show'); }; el.append(b); }
  el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), undo ? 6000 : 2600);
}
function countTo(el, from, to, fmt = money) {
  if (!el) return;
  if (RM || from === to) { el.innerHTML = fmt(to); return; }
  const t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 900); el.innerHTML = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function grow() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('[data-w]').forEach(el => el.style.width = el.dataset.w);
    $$('[data-h]').forEach(el => el.style.height = el.dataset.h);
    $$('[data-off]').forEach(el => el.style.strokeDashoffset = el.dataset.off);
  }));
}
function enter(v) { const el = $('#view-' + v); el.classList.add('enter'); setTimeout(() => el.classList.remove('enter'), 1200); }

/* ---------- render: home ---------- */
function renderHome() {
  const all = list(), now = new Date(), mKey = ymd(now).slice(0, 7), L = all.filter(e => e.day.startsWith(mKey)), tot = sum(L), ct = catTotals(L);
  const lim = S.cats.reduce((a, c) => a + (+c.limit || 0), 0), r = lim ? tot / lim : 0, dom = now.getDate();
  const today = sum(all.filter(e => e.day === ymd(now)));
  const B = balance(), bal = B.bal, incM = B.inc, inc = B.inc + Math.max(0, B.p.carry);
  const state = bal < 0 ? 'var(--bad)' : inc > 0 && bal / inc < .15 ? 'var(--warn)' : (!inc && lim ? health(r) : 'var(--ok)');
  const hc = bal < 0 || (inc > 0 && bal / inc < .15) ? state : 'var(--accent)';
  root.style.setProperty('--mood', state);
  const prevKey = ymd(new Date(now.getFullYear(), now.getMonth() - 1, 1)).slice(0, 7);
  const prevTo = sum(all.filter(e => e.day.startsWith(prevKey) && +e.day.slice(8) <= dom)), delta = prevTo ? (tot - prevTo) / prevTo : null;
  // last 7 days
  S.wk = [...Array(7)].map((_, i) => { const d = new Date(now); d.setDate(now.getDate() - (6 - i)); const k = ymd(d); return { k, v: sum(all.filter(e => e.day === k)), wd: d.toLocaleDateString(loc(), { weekday: 'narrow' }), wl: d.toLocaleDateString(loc(), { weekday: 'short' }) }; });
  const wmx = Math.max(...S.wk.map(x => x.v), 1), wtot = S.wk.reduce((a, x) => a + x.v, 0);
  // insights
  const topC = Object.entries(ct).sort((a, b) => b[1] - a[1])[0], big = [...L].sort((a, b) => b.iqd - a.iqd)[0];
  const spent = new Set(L.map(e => e.day)); let free = 0; for (let d = 1; d <= dom; d++) if (!spent.has(`${mKey}-${String(d).padStart(2, '0')}`)) free++;
  const buds = S.cats.filter(c => c.limit > 0), dt = debtTotals(), od = D.filter(d => dueState(d) === 'overdue').length;
  const dStrip = D.some(d => left(d) > 0) ? `<button class="glass dstrip rise" style="--i:6" data-act="godebts"><span>💸</span><div><small>${T('debt.you')}</small><b>${money(dt.owe)}</b></div><div><small>${T('debt.them')}</small><b>${money(dt.owed)}</b></div>${od ? `<span class="badge overdue">${nf(od)} ${T('debt.overdue')}</span>` : ''}</button>` : '';
  $('#view-home').innerHTML = `
  <div class="mh rise" style="--i:0;--hc:${hc}">
    <i class="mh-glow"></i><i class="mh-ring"></i>
    <small class="mh-l">${T('bal.title')}</small>
    <div class="mh-n ${bal < 0 ? 'neg' : ''}"><span id="heroAmt">${heroFmt(bal)}</span></div>
    <small class="mh-sub">${B.p.start ? T('bal.since') + ' ' + fmtDay(B.p.start) + (incM ? ' · +' + money(incM) : '') : (incM ? '+' + money(incM) : T('bal.hint'))}</small>
    <div class="mh-btns"><button class="addm" data-act="addmoney"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>${T('bal.add')}</button><button class="newp" data-act="newperiod">↻ ${T('bal.new')}</button></div>
  </div>
  <div class="stats two rise" style="--i:1">
    <div class="stat big"><small>${T('home.spent')}</small><b id="heroSpent">${money(tot)}</b>${delta !== null ? `<span class="delta ${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '▲' : '▼'} ${T('an.vs').replace('{n}', pct(Math.abs(delta)))}</span>` : ''}</div>
    <div class="stat big"><small>${T('stat.today')}</small><b id="heroToday">${money(today)}</b></div></div>
  ${all.length ? `
  <div class="glass wk rise" style="--i:2"><div class="wk-h"><b>${T('home.week')}</b><span>${money(wtot)}</span></div>
    <div class="wk-b">${S.wk.map((x, i) => `<button class="wd ${i === S.wday ? 'sel' : ''}" data-act="wday" data-i="${i}"><span class="wb"><i style="height:0;transition-delay:${i * 70}ms" data-h="${x.v ? Math.max(x.v / wmx * 64, 8) : 4}px"></i></span><small>${esc(x.wd)}</small></button>`).join('')}</div>
    <div class="wk-r" id="wkR"></div></div>
  ${L.length ? `<div class="ins rise" style="--i:3">
    <div class="tile"><span class="ti">${esc(catIcon(topC[0]))}</span><small>${T('ins.top')}</small><b>${esc(catName(topC[0]))}</b><em>${money(topC[1])}</em></div>
    <div class="tile"><span class="ti">💎</span><small>${T('ins.big')}</small><b>${esc(big.note) || esc(spLabel(big.splits[0]))}</b><em>${money(big.iqd)}</em></div>
    <div class="tile"><span class="ti">🌿</span><small>${T('ins.free')}</small><b>${nf(free)} ${T('ins.days')}</b><em>${nf(dom)} ${T('ins.days')}</em></div>
    <div class="tile"><span class="ti">🧾</span><small>${T('ins.count')}</small><b>${nf(L.length)}</b><em>${monthLabel()}</em></div></div>` : ''}`
  : `<div class="glass emp rise" style="--i:2"><div class="ecard"><b></b></div><h3>${T('home.e1')}</h3><p>${T('home.e2')}</p></div>`}
  ${dStrip}
  ${buds.length ? `<h2 class="sec rise" style="--i:7">${T('home.budgets')}</h2>
  <div class="glass list rise" style="--i:8">${buds.map(c => { const v = ct[c.id] || 0, q = v / c.limit;
    return `<div class="bud"><div class="bud-top"><span>${esc(c.ic)} ${esc(catName(c.id))}</span><span>${money(v)} / ${money(c.limit)}</span></div><div class="track-bar"><div style="width:0;background:${health(q)}" data-w="${Math.min(q, 1) * 100}%"></div></div></div>`; }).join('')}</div>` : ''}`;
  A.wday({ dataset: { i: S.wday } });
  countTo($('#heroAmt'), S.shown, bal, heroFmt); S.shown = bal; countTo($('#heroSpent'), S.shownS, tot); S.shownS = tot; countTo($('#heroToday'), S.shownT, today); S.shownT = today; grow();
}

/* ---------- render: analytics (redesigned) ---------- */
function groupCats(ents, tot) {
  const keep = [], merged = []; let rest = 0;
  ents.forEach(([k, v], i) => { if (k === 'other' || (i < 5 && v / tot >= .04)) keep.push([k, v]); else { rest += v; merged.push([k, v]); } });
  if (rest) { const o = keep.find(x => x[0] === 'other'); if (o) o[1] += rest; else keep.push(['other', rest]); }
  return { keep: keep.sort((a, b) => b[1] - a[1]), merged };
}
function renderAnalytics() {
  const L = list().filter(e => e.day.startsWith(S.month)), tot = sum(L), ct = catTotals(L);
  const [y, m] = S.month.split('-').map(Number), dim = new Date(y, m, 0).getDate(), days = Array(dim).fill(0);
  L.forEach(e => days[+e.day.slice(8) - 1] += e.iqd);
  const mx = Math.max(...days, 1), peak = days.indexOf(mx), sel = S.day && S.day.startsWith(S.month) ? +S.day.slice(8) - 1 : peak;
  const prevKey = ymd(new Date(y, m - 2, 1)).slice(0, 7), prev = sum(list().filter(e => e.day.startsWith(prevKey)));
  const cur = S.month === ymd(new Date()).slice(0, 7), avg = tot / (cur ? new Date().getDate() : dim), delta = prev ? (tot - prev) / prev : null;
  const { keep, merged } = groupCats(Object.entries(ct).sort((a, b) => b[1] - a[1]), tot);
  const detail = key => { const t = {};
    if (key === 'other') { merged.forEach(([k, v]) => t[catIcon(k) + ' ' + catName(k)] = v); if (ct.other) t[catIcon('other') + ' ' + catName('other')] = ct.other; }
    else L.forEach(e => e.splits.forEach(sp => { if (sp.cat === key) { const lb = subOf(sp) ? subOf(sp).ic + ' ' + subOf(sp).name : T('an.general'); t[lb] = (t[lb] || 0) + sp.iqd; } }));
    return Object.entries(t).sort((a, b) => b[1] - a[1]); };
  const catsHTML = `
    <div class="glass an-card rise" style="--i:3"><div class="stack">${keep.map(([k, v], i) => `<i style="flex:${v};background:${COL[i % 9]}"></i>`).join('')}</div></div>
    <div class="glass an-card rise" style="--i:4">${keep.map(([k, v], i) => { const det = detail(k), open = S.hl === k && det.length > 1;
      return `<div class="crw"><button class="crt" data-act="seg" data-k="${k}"><span class="cic" style="background:color-mix(in srgb,${COL[i % 9]} 20%,transparent);color:${COL[i % 9]}">${esc(catIcon(k))}</span>
        <span class="cn"><b>${esc(catName(k))}</b><small>${pct(v / tot)}${det.length > 1 ? ` · ${nf(det.length)} <i class="car ${open ? 'up' : ''}">▾</i>` : ''}</small></span><b class="ca">${money(v)}</b></button>
        <div class="cbar"><i style="width:0;background:${COL[i % 9]}" data-w="${v / tot * 100}%"></i></div>
        ${open ? `<div class="subl">${det.map(([lb, vv]) => `<div class="sl"><span>${esc(lb)}</span><b>${money(vv)}</b><em>${pct(vv / v)}</em></div>`).join('')}</div>` : ''}</div>`; }).join('')}</div>`;
  const top = [...L].sort((a, b) => b.iqd - a.iqd).slice(0, 5);
  const daysHTML = `
    <div class="glass an-card rise" style="--i:3"><div class="dayinfo"><span>${fmtDay(S.month + '-' + String(sel + 1).padStart(2, '0'))}${sel === peak && mx > 1 ? ' · ' + T('an.peak') : ''}</span><b>${money(days[sel])}</b></div>
      <div class="bars">${days.map((v, i) => `<button class="bar ${i === sel ? 'sel' : ''}" data-act="day" data-d="${i + 1}" aria-label="${i + 1}"><i style="height:0" data-h="${v ? Math.max(v / mx * 100, 5) : 0}%"></i></button>`).join('')}</div>
      <div class="ticks"><span>1</span><span>${Math.round(dim / 3)}</span><span>${Math.round(dim * 2 / 3)}</span><span>${dim}</span></div></div>
    <div class="glass an-card rise" style="--i:4"><h3 class="an-h">${T('an.top')}</h3>${top.map((e, i) => `<div class="top"><span class="rk">${nf(i + 1)}</span><span class="tx-b"><b>${esc(e.note) || esc(e.splits.map(spLabel).join(' + '))}</b><small>${fmtDay(e.day)}</small></span><b>${money(e.iqd)}</b></div>`).join('')}</div>`;
  $('#view-analytics').innerHTML = `
  <div class="pillnav rise" style="--i:0"><button data-act="month" data-d="-1">‹</button><b>${monthLabel()}</b><button data-act="month" data-d="1">›</button></div>
  ${L.length ? `
  <div class="glass an-hero rise" style="--i:1"><small>${T('stat.total')}</small><div class="an-big">${money(tot)}</div>
    ${delta !== null ? `<span class="delta ${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '▲' : '▼'} ${T('an.vs').replace('{n}', pct(Math.abs(delta)))}</span>` : ''}
    <div class="an-mini"><div><small>${T('stat.avg')}</small><b>${money(avg)}</b></div><div><small>${T('stat.count')}</small><b>${nf(L.length)}</b></div><div><small>${T('an.peak')}</small><b>${fmtDay(S.month + '-' + String(peak + 1).padStart(2, '0'))}</b></div></div></div>
  <div class="seg full rise" style="--i:2">${[['cats', 'an.cats'], ['days', 'an.days']].map(([k, l]) => `<button class="${S.achart === k ? 'on' : ''}" data-act="achart" data-v="${k}">${T(l)}</button>`).join('')}</div>
  ${S.achart === 'days' ? daysHTML : catsHTML}
  <div class="btns rise" style="--i:5"><button class="btn" data-act="pdf">${T('an.pdf')}</button></div>`
  : `<div class="glass empty rise" style="--i:1">${T('an.none')}</div>`}`;
  grow();
}

/* ---------- render: settings ---------- */
function renderSettings() {
  const n = S.cats.length;
  $('#view-settings').innerHTML = `
  <h2 class="sec">${T('set.language')}</h2><div class="glass pad"><div class="seg"><button class="${S.lang === 'en' ? 'on' : ''}" data-act="lang" data-v="en">English</button><button class="${S.lang === 'ar' ? 'on' : ''}" data-act="lang" data-v="ar">العربية</button></div></div>
  <h2 class="sec">${T('set.theme')}</h2><div class="glass pad"><div class="themes">${Object.entries(THEMES).map(([k, [a, b, c]]) =>
    `<button class="thm ${S.theme === k ? 'on' : ''}" data-act="theme" data-v="${k}"><span class="thm-pv" style="background:linear-gradient(135deg,${a},${b})"><i style="background:${c}"></i><i style="background:${c};opacity:.45"></i></span><b>${T('th.' + k)}</b></button>`).join('')}</div></div>
  <h2 class="sec">${T('set.currency')}</h2><div class="glass pad"><div class="seg" style="margin-bottom:12px">${['IQD', 'USD'].map(c => `<button class="${S.disp === c ? 'on' : ''}" data-act="disp" data-v="${c}">${c}</button>`).join('')}</div>
    <label class="rate">1 USD = <input data-chg="rate" type="number" inputmode="numeric" min="1" value="${S.rate}"> IQD</label></div>
  <h2 class="sec">${T('set.bal')}</h2><div class="glass pad"><p class="note">${T('set.bal.d')}</p>
    <div class="lbl" style="margin-top:0">${T('set.bal.year')}</div><div class="seg">${[[true, 'set.on'], [false, 'set.off']].map(([v, k]) => `<button class="${S.autoYear === v ? 'on' : ''}" data-act="autoyear" data-v="${v}">${T(k)}</button>`).join('')}</div>
    <div class="btns"><button class="btn ghost" data-act="newperiod">↻ ${T('bal.new')}</button></div></div>
  <h2 class="sec">${T('set.hist')}</h2><div class="glass pad"><p class="note">${T('set.hist.d')}</p><div class="btns"><button class="btn ghost" data-act="hist">${T('set.hist.btn')} (${nf(list().length)})</button></div></div>
  <h2 class="sec">${T('set.budgets')}</h2><div class="glass pad"><p class="note">${T('set.budgets.d')}</p>
  ${S.cats.map((c, i) => `<div class="cbox"><div class="chead">
      <span class="ord"><button data-act="cup" data-id="${esc(c.id)}" ${i === 0 ? 'disabled' : ''} aria-label="up">▲</button><button data-act="cdown" data-id="${esc(c.id)}" ${i === n - 1 ? 'disabled' : ''} aria-label="down">▼</button></span>
      <input class="in ic" maxlength="2" data-chg="cic" data-id="${esc(c.id)}" value="${esc(c.ic)}"><input class="in nm" data-chg="cname" data-id="${esc(c.id)}" value="${esc(catName(c.id))}">
      <button class="x sub ${S.openCat === c.id ? 'on' : ''}" data-act="cexp" data-id="${esc(c.id)}" aria-label="subcategories">▾ ${nf((c.subs || []).length)}</button>${n > 1 ? `<button class="x" data-act="delcat" data-id="${esc(c.id)}">✕</button>` : ''}</div>
    <div class="climit"><small>${T('set.limit')}</small><input class="in" type="number" inputmode="numeric" min="0" data-chg="limit" data-id="${esc(c.id)}" value="${c.limit || 0}"></div>
    ${S.openCat === c.id ? `<div class="subed">${(c.subs || []).map(sb => `<div class="srow"><input class="in ic" maxlength="2" data-chg="sic" data-id="${esc(c.id)}" data-sid="${esc(sb.id)}" value="${esc(sb.ic)}"><input class="in nm" data-chg="sname" data-id="${esc(c.id)}" data-sid="${esc(sb.id)}" value="${esc(sb.name)}"><button class="x" data-act="delsub" data-id="${esc(c.id)}" data-sid="${esc(sb.id)}">✕</button></div>`).join('')}
      <div class="srow"><input class="in ic" maxlength="2" data-sai placeholder="•"><input class="in nm" data-san placeholder="${T('set.pname')}"><button class="btn" data-act="addsub" data-id="${esc(c.id)}" style="flex:none;padding:10px 14px">${T('set.sadd')}</button></div></div>` : ''}</div>`).join('')}
    <div class="lbl">${T('set.cadd')}</div><div class="two"><input class="in" id="ci" maxlength="2" placeholder="🏷️" style="max-width:64px"><input class="in" id="cn" placeholder="${T('set.pname')}"><input class="in" id="cl" type="number" inputmode="numeric" placeholder="${T('set.limit')}"></div>
    <div class="btns"><button class="btn" data-act="addcat">${T('set.cadd')}</button></div></div>
  <h2 class="sec">${T('set.backup')}</h2><div class="glass pad"><p class="note">${T('set.backup.d')}</p><div class="btns"><button class="btn ghost" data-act="backup">${T('bk.export')}</button><button class="btn ghost" data-act="restore">${T('bk.import')}</button></div></div>`;
}
function renderAll() {
  $('#title').textContent = S.view === 'home' ? greet() : T('nav.' + S.view); $('#sub').textContent = `${new Date().toLocaleDateString(loc(), { weekday: 'long' })} · ${fmtDay(ymd(new Date()))}`;
  const busy = v => document.activeElement?.closest('#view-' + v) && document.activeElement.matches('input,select');
  renderHome(); renderAnalytics(); renderDebts(); if (!busy('history')) renderHistory(); if (!busy('settings')) renderSettings();
}
function applyLang() {
  root.lang = S.lang; root.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-i18n]').forEach(el => el.textContent = T(el.dataset.i18n)); renderAll();
}
function applyTheme(swap) {
  if (swap && !RM) { root.classList.add('swap'); setTimeout(() => root.classList.remove('swap'), 700); }
  root.dataset.theme = S.theme;
  requestAnimationFrame(() => $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg2').trim());
}

/* ---------- add / edit sheet ---------- */
let F = null;
const encCat = (c, sb) => c + (sb ? '|' + sb : '');
const catOpts = sel => S.cats.map(c => `<option value="${esc(c.id)}" ${sel === c.id ? 'selected' : ''}>${esc(c.ic)} ${esc(catName(c.id))}</option>` +
  (c.subs || []).map(sb => `<option value="${esc(c.id)}|${esc(sb.id)}" ${sel === c.id + '|' + sb.id ? 'selected' : ''}>\u00a0\u00a0↳ ${esc(sb.name)}</option>`).join('')).join('');
const formTotal = () => F.split ? F.lines.reduce((a, l) => a + (+l.amt || 0), 0) : +F.amt || 0;
const eqText = () => { const v = formTotal(); return v && F.cur === 'USD' ? '≈ ' + money(v * S.rate) : ''; };
const dateField = (tg, key, val) => `<div class="datef"><input class="in" inputmode="numeric" maxlength="10" placeholder="YYYY/MM/DD" data-dt="${tg}.${key}" value="${val ? val.replace(/-/g, '/') : ''}"><button type="button" class="cal" data-act="cal" aria-label="calendar">📅</button><input type="date" class="dhid" tabindex="-1" value="${val || ''}"></div>`;
const fmtDigits = v => { const d = v.replace(/\D/g, '').slice(0, 8); return d.length > 6 ? `${d.slice(0, 4)}/${d.slice(4, 6)}/${d.slice(6)}` : d.length > 4 ? `${d.slice(0, 4)}/${d.slice(4)}` : d; };
const dtObj = tg => tg === 'F' ? F : tg === 'IF' ? IF : tg === 'PF' ? PF : DF;
const dateOk = t => { if (!/^\d{4}\/\d{2}\/\d{2}$/.test(t)) return false; const i = t.replace(/\//g, '-'), d = new Date(i + 'T00:00'); return !isNaN(d) && ymd(d) === i; };
function openSheet(id) {
  const e = id && X.find(x => x.id === id), c0 = S.cats[0].id;
  F = e ? { id: e.id, cur: e.cur, day: e.day, note: e.note || '', split: e.splits.length > 1, cat: e.splits[0].cat, sub: e.splits[0].sub || null, open: e.splits[0].sub ? e.splits[0].cat : null, amt: e.amt,
      lines: e.splits.map(sp => ({ cat: encCat(sp.cat, sp.sub), amt: e.cur === 'USD' ? +(sp.iqd / (e.rate || S.rate)).toFixed(2) : sp.iqd })) }
    : { cur: 'IQD', day: ymd(new Date()), note: '', split: false, cat: c0, sub: null, open: null, amt: '', lines: [{ cat: c0, amt: '' }, { cat: S.cats[1]?.id || c0, amt: '' }] };
  if (!catById(F.cat)) { F.cat = c0; F.sub = null; }
  $('#sheetBg').hidden = false; drawSheet(); buzz();
}
function drawSheet() {
  const open = F.open && catById(F.open);
  $('#sheet').innerHTML = `<div class="grab"></div><h2>${T(F.id ? 'edit.title' : 'add.title')}</h2>
  <div class="amtbox"><input id="fAmt" data-inp="amt" inputmode="decimal" placeholder="0" value="${F.split ? (formTotal() || '') : F.amt}" ${F.split ? 'disabled' : ''}>
    <div class="seg">${['IQD', 'USD'].map(c => `<button class="${F.cur === c ? 'on' : ''}" data-act="cur" data-v="${c}">${c}</button>`).join('')}</div></div>
  <div class="equiv" id="fEq">${eqText()}</div>
  <label class="lbl">${T('add.cat')}</label>
  ${F.split ? F.lines.map((l, i) => `<div class="line"><select class="in" data-inp="lcat" data-i="${i}">${catOpts(l.cat)}</select><input class="in" inputmode="decimal" data-inp="lamt" data-i="${i}" value="${l.amt}" placeholder="0"><button class="x" data-act="rmline" data-i="${i}">✕</button></div>`).join('') + `<button class="chip" data-act="addline">+ ${T('add.line')}</button>`
    : `<div class="chips">${S.cats.map(c => `<button class="chip ${F.cat === c.id ? 'on' : ''}" data-act="fcat" data-v="${esc(c.id)}">${esc(c.ic)} ${esc(catName(c.id))}${(c.subs || []).length ? `<i class="car ${F.open === c.id ? 'up' : ''}">▾</i>` : ''}</button>`).join('')}<button class="chip dash ${F.newCat ? 'on' : ''}" data-act="fnew">＋ ${T('add.custom')}</button></div>
      ${open && (open.subs || []).length ? `<div class="subs">${open.subs.map(sb => `<button class="chip sm ${F.cat === open.id && F.sub === sb.id ? 'on' : ''}" data-act="fsub" data-v="${esc(sb.id)}">${esc(sb.ic)} ${esc(sb.name)}</button>`).join('')}</div>` : ''}
      ${F.newCat ? `<div class="two newcat"><input class="in" id="fci" maxlength="2" placeholder="🏷️" style="max-width:64px"><input class="in" id="fcn" placeholder="${T('add.cname')}"><button class="btn" data-act="fcatadd" style="flex:none">${T('add.cadd')}</button></div>` : ''}`}
  <div style="margin-top:10px"><button class="chip ${F.split ? 'on' : ''}" data-act="split">🧾 ${T('add.split')}</button></div>
  <div class="two"><div><label class="lbl">${T('add.note')}</label><input class="in" data-inp="note" value="${esc(F.note)}"></div>
    <div style="flex:.9"><label class="lbl">${T('add.date')}</label>${dateField('F', 'day', F.day)}</div></div>
  <div class="btns">${F.id ? `<button class="btn danger" data-act="fdel">${T('add.delete')}</button>` : ''}<button class="btn" data-act="fsave">${T('add.save')}</button></div>`;
}
function closeSheet() { $('#sheetBg').hidden = true; F = null; DF = null; IF = null; PF = null; }
function saveSheet() {
  const toI = v => Math.round(F.cur === 'USD' ? v * S.rate : v);
  const splits = F.split ? F.lines.map(l => { const [c, sb] = l.cat.split('|'); return { cat: c, ...(sb ? { sub: sb } : {}), iqd: toI(+l.amt || 0) }; }).filter(x => x.iqd > 0)
    : (toI(+F.amt || 0) > 0 ? [{ cat: F.cat, ...(F.sub ? { sub: F.sub } : {}), iqd: toI(+F.amt) }] : []);
  if (!splits.length) return toast(T('err.amount'));
  const day = F.day || ymd(new Date()), pre = catTotals(list().filter(e => e.id !== F.id && e.day.startsWith(day.slice(0, 7))));
  const base = { day, amt: formTotal(), cur: F.cur, iqd: sum(splits), splits, note: F.note.trim(), rate: S.rate, ts: new Date().toISOString() };
  const i = F.id ? X.findIndex(x => x.id === F.id) : -1;
  if (i >= 0) X[i] = { ...X[i], ...base }; else X.push({ id: uid(), ...base });
  let warn = null;
  splits.forEach(sp => { const lim = limitOf(sp.cat), a = (pre[sp.cat] || 0) / lim, b = ((pre[sp.cat] || 0) + sp.iqd) / lim;
    if (lim > 0 && ((a < .9 && b >= .9) || (a < .75 && b >= .75))) warn = T('warn.budget').replace('{c}', catName(sp.cat)).replace('{p}', pct(b)); });
  closeSheet(); saveX(); renderAll(); buzz(); toast(warn || T('toast.saved'));
}

/* ---------- money added (income) ---------- */
let IF = null;
function openIncome(id) {
  const e = id && W.find(x => x.id === id);
  IF = e ? { id: e.id, amt: e.amt, cur: e.cur, note: e.note || '', day: e.day } : { amt: '', cur: 'IQD', note: '', day: ymd(new Date()) };
  $('#sheetBg').hidden = false; drawIncome(); buzz();
}
const incEq = () => IF.cur === 'USD' && +IF.amt ? '≈ ' + money(+IF.amt * S.rate) : '';
function drawIncome() {
  $('#sheet').innerHTML = `<div class="grab"></div><h2>${T(IF.id ? 'inc.edit' : 'inc.title')}</h2>
  <div class="amtbox"><input id="iAmt" data-iinp="amt" inputmode="decimal" placeholder="0" value="${IF.amt}"><div class="seg">${['IQD', 'USD'].map(c => `<button class="${IF.cur === c ? 'on' : ''}" data-act="icur" data-v="${c}">${c}</button>`).join('')}</div></div>
  <div class="equiv" id="iEq">${incEq()}</div>
  <div class="two"><div><label class="lbl">${T('inc.note')}</label><input class="in" data-iinp="note" value="${esc(IF.note)}"></div><div style="flex:.9"><label class="lbl">${T('add.date')}</label>${dateField('IF', 'day', IF.day)}</div></div>
  <div class="btns">${IF.id ? `<button class="btn danger" data-act="idelsheet">${T('add.delete')}</button>` : ''}<button class="btn" data-act="isave">${T('add.save')}</button></div>`;
}
function saveIncome() {
  const amt = +IF.amt; if (!(amt > 0)) return toast(T('err.amount'));
  const base = { day: IF.day || ymd(new Date()), amt, cur: IF.cur, iqd: Math.round(IF.cur === 'USD' ? amt * S.rate : amt), note: IF.note.trim(), rate: S.rate, ts: new Date().toISOString() };
  const i = IF.id ? W.findIndex(x => x.id === IF.id) : -1;
  if (i >= 0) W[i] = { ...W[i], ...base }; else W.push({ id: uid(), ...base });
  closeSheet(); saveW(); renderAll(); buzz(); toast(T('inc.saved'));
}
function delInc(id) {
  const gone = W.filter(e => e.id === id); if (!gone.length) return;
  W = W.filter(e => e.id !== id); saveW(); renderAll();
  toast(T('toast.deleted'), () => { W.push(...gone); saveW(); renderAll(); });
}

/* ---------- new balance period ---------- */
let PF = null;
function openPeriod() { PF = { day: ymd(new Date()), mode: 'zero' }; $('#sheetBg').hidden = false; drawPeriod(); buzz(); }
function drawPeriod() {
  const carryV = balAt(PF.day);
  $('#sheet').innerHTML = `<div class="grab"></div><h2>${T('per.title')}</h2><p class="note">${T('per.d')}</p>
  <label class="lbl">${T('add.date')}</label>${dateField('PF', 'day', PF.day)}
  <div class="vis" style="margin-top:16px">
    <button class="vopt ${PF.mode === 'zero' ? 'on' : ''}" data-act="pmode" data-v="zero"><span>0️⃣</span><div><b>${T('per.zero')}</b><small>${T('per.zero.d')}</small></div></button>
    <button class="vopt ${PF.mode === 'carry' ? 'on' : ''}" data-act="pmode" data-v="carry"><span>↪️</span><div><b>${T('per.carry').replace('{n}', money(carryV))}</b><small>${T('per.carry.d')}</small></div></button></div>
  <div class="btns"><button class="btn" data-act="pgo">${T('per.go')}</button></div>`;
}
function startPeriod() {
  const old = S.period; S.period = { start: PF.day, carry: PF.mode === 'carry' ? balAt(PF.day) : 0 };
  closeSheet(); savePrefs(); S.shown = 0; renderAll(); buzz();
  toast(T('per.done'), () => { S.period = old; savePrefs(); renderAll(); });
}

/* ---------- history (all payments, quick delete) ---------- */
const TRASH = '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
function histItems() {
  const q = S.q.trim().toLowerCase();
  return list().filter(e => !q || (e.note || '').toLowerCase().includes(q) || e.splits.some(x => catName(x.cat).toLowerCase().includes(q)) || String(e.iqd).includes(q)).sort(byDayDesc);
}
function renderHistory() {
  const pay = S.htab !== 'inc';
  $('#view-history').innerHTML = `
  <button class="back rise" style="--i:0" data-act="hback">‹ ${T('nav.settings')}</button>
  <div class="seg full rise" style="--i:0;margin-bottom:14px">${[['pay', 'inc.tab.pay'], ['inc', 'inc.tab.in']].map(([k, l]) => `<button class="${S.htab === k ? 'on' : ''}" data-act="htab" data-v="${k}">${T(l)}</button>`).join('')}</div>
  ${pay ? `<div class="hbar rise" style="--i:0"><input class="in" data-hq placeholder="${T('hist.search')}" value="${esc(S.q)}"><button class="btn ghost" data-act="hsel">${T(S.sel ? 'hist.done' : 'hist.select')}</button></div>
  <div class="glass selbar" id="selBar" ${S.sel ? '' : 'hidden'}><span id="selN"></span><button class="btn ghost" data-act="hall">${T('hist.all')}</button><button class="btn danger" id="selDel" data-act="hbulk">${T('add.delete')}</button></div>` : ''}
  <div id="hList"></div>`;
  drawHList();
}
function drawInc() {
  const items = [...W].sort((a, b) => a.day < b.day ? 1 : a.day > b.day ? -1 : a.ts < b.ts ? 1 : -1);
  $('#hList').innerHTML = items.length ? `<div class="glass list rise" style="--i:1">${items.map(e => `<div class="hr" data-act="irow" data-id="${e.id}"><span class="tx-ic">💰</span><span class="tx-b"><b>${esc(e.note) || T('inc.money')}</b><small>${fmtDay(e.day)}</small></span><span class="tx-r"><b class="pos">+${money(e.iqd)}</b></span><button class="trash" data-act="idel" data-id="${e.id}" aria-label="${T('add.delete')}">${TRASH}</button></div>`).join('')}</div>` : `<div class="glass empty">${T('inc.none')}</div>`;
}
function drawHList() {
  if (S.htab === 'inc') return drawInc();
  const items = histItems(), shown = items.slice(0, S.hlimit), dayTot = {}; let html = '', last = '';
  items.forEach(e => dayTot[e.day] = (dayTot[e.day] || 0) + e.iqd);
  shown.forEach(e => {
    if (e.day !== last) { last = e.day; html += `<div class="dh"><span>${new Date(e.day + 'T00:00').toLocaleDateString(loc(), { weekday: 'short' })} · ${fmtDay(e.day)}</span><b>${money(dayTot[e.day])}</b></div>`; }
    const multi = e.splits.length > 1, cat = e.splits[0].cat, on = S.picked.has(e.id);
    html += `<div class="hr ${on ? 'on' : ''}" data-act="${S.sel ? 'hpick' : 'row'}" data-id="${e.id}">${S.sel ? `<span class="ck ${on ? 'on' : ''}"></span>` : ''}
      <span class="tx-ic">${multi ? '🧾' : spIcon(e.splits[0])}</span><span class="tx-b"><b>${esc(e.note) || (multi ? T('add.split') : esc(spLabel(e.splits[0])))}</b><small>${e.note ? esc(e.splits.map(spLabel).join(' + ')) : ''}</small></span>
      <span class="tx-r"><b>${money(e.iqd)}</b></span>${S.sel ? '' : `<button class="trash" data-act="hdel" data-id="${e.id}" aria-label="${T('add.delete')}">${TRASH}</button>`}</div>`;
  });
  $('#hList').innerHTML = items.length ? `<div class="glass list rise" style="--i:1">${html}${items.length > S.hlimit ? `<button class="btn ghost" style="width:100%;margin:12px 0 6px" data-act="hmore">${T('hist.more')}</button>` : ''}</div>` : `<div class="glass empty">${T('hist.none')}</div>`;
  const n = S.picked.size; $('#selN').textContent = T('hist.selected').replace('{n}', nf(n)); $('#selDel').disabled = !n;
}
function delTx(ids) {
  const gone = X.filter(e => ids.includes(e.id)); if (!gone.length) return;
  X = X.filter(e => !ids.includes(e.id)); saveX(); renderAll();
  toast((gone.length > 1 ? nf(gone.length) + ' ' : '') + T('toast.deleted'), () => { X.push(...gone); saveX(); renderAll(); });
}

/* ---------- debts ---------- */
const paid = d => d.pays.reduce((a, p) => a + p.amt, 0);
const left = d => Math.max(0, +(d.amt - paid(d)).toFixed(2));
const toIqd = (d, v) => d.cur === 'USD' ? v * (d.rate || S.rate) : v;
const fmtC = (v, cur) => iso(cur === 'USD' ? nf(v, { style: 'currency', currency: 'USD' }) : nf(Math.round(v)) + ' ' + T('cur.IQD'));
const dueState = d => { if (!left(d)) return 'settled'; if (!d.due) return ''; const t = ymd(new Date()); if (d.due < t) return 'overdue'; const n = new Date(); n.setDate(n.getDate() + 7); return d.due <= ymd(n) ? 'soon' : ''; };
const debtTotals = () => { let owe = 0, owed = 0; D.forEach(d => { const v = toIqd(d, left(d)); if (d.dir === 'owe') owe += v; else owed += v; }); return { owe, owed }; };
const hue = s => COL[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 9];
function renderDebts() {
  const t = debtTotals(), f = S.dfilter, net = t.owed - t.owe;
  const act = D.filter(d => left(d) > 0 && (f === 'all' || d.dir === f)).sort((a, b) => (a.due || '9999') < (b.due || '9999') ? -1 : 1);
  const done = D.filter(d => !left(d) && (f === 'all' || d.dir === f)).sort((a, b) => a.ts < b.ts ? 1 : -1).slice(0, 10);
  const card = (d, i) => { const st = dueState(d), pr = d.amt ? Math.min(paid(d) / d.amt, 1) : 0;
    return `<button class="dbt rise" style="--i:${i}" data-act="debt" data-id="${d.id}"><span class="dav" style="background:${hue(d.who)}">${esc([...d.who][0]?.toUpperCase() || '?')}</span>
      <span class="dbt-b"><b>${esc(d.who)}</b><small>${T('debt.d.' + d.dir)}${d.due ? ' · ' + fmtDay(d.due) : ''}${d.note ? ' · ' + esc(d.note) : ''}</small>
      <span class="track-bar"><div style="width:0;background:${d.dir === 'owe' ? 'var(--bad)' : 'var(--ok)'}" data-w="${pr * 100}%"></div></span></span>
      <span class="tx-r"><b>${fmtC(st === 'settled' ? d.amt : left(d), d.cur)}</b>${st ? `<span class="badge ${st}">${T('debt.' + st)}</span>` : `<small>${pct(pr)} ${T('debt.paid')}</small>`}</span></button>`; };
  $('#view-debts').innerHTML = `
  <div class="stats rise" style="--i:0">
    <div class="stat"><small>${T('debt.you')}</small><b>${money(t.owe)}</b></div>
    <div class="stat"><small>${T('debt.them')}</small><b>${money(t.owed)}</b></div>
    <div class="stat"><small>${T('debt.net')}</small><b>${net < 0 ? '−' : net > 0 ? '+' : ''}${money(Math.abs(net))}</b></div></div>
  <div class="seg full rise" style="--i:1;margin-top:14px">${[['all', 'debt.all'], ['owe', 'debt.owe'], ['owed', 'debt.owed']].map(([k, l]) => `<button class="${f === k ? 'on' : ''}" data-act="dfilter" data-v="${k}">${T(l)}</button>`).join('')}</div>
  ${act.length ? `<div class="glass list rise" style="--i:2;margin-top:14px">${act.map((d, i) => card(d, i + 3)).join('')}</div>` : (done.length ? '' : `<div class="glass empty rise" style="--i:2;margin-top:14px">${T('debt.empty')}</div>`)}
  ${done.length ? `<h2 class="sec rise" style="--i:4">${T('debt.settled')}</h2><div class="glass list rise" style="--i:5">${done.map((d, i) => card(d, i + 6)).join('')}</div>` : ''}`;
  grow();
}
let DF = null;
function openDebt(id) {
  const d = id && D.find(x => x.id === id);
  DF = d ? { id, dir: d.dir, who: d.who, amt: d.amt, cur: d.cur, due: d.due || '', note: d.note || '' } : { dir: 'owe', who: '', amt: '', cur: 'IQD', due: '', note: '' };
  $('#sheetBg').hidden = false; drawDebt(); buzz();
}
function drawDebt() {
  const d = DF.id && D.find(x => x.id === DF.id), hasP = d && d.pays.length, names = [...new Set(D.map(x => x.who))];
  $('#sheet').innerHTML = `<div class="grab"></div><h2>${T(d ? 'debt.edit' : 'debt.new')}</h2>
  ${d ? `<div class="dsum"><div><small>${T('debt.left')}</small><b>${fmtC(left(d), d.cur)}</b></div><div><small>${T('debt.paid')}</small><b>${fmtC(paid(d), d.cur)}</b></div></div>
    <div class="track-bar" style="margin:10px 0 4px"><div style="width:${d.amt ? Math.min(paid(d) / d.amt, 1) * 100 : 0}%;background:var(--ok)"></div></div>
    ${left(d) ? `<label class="lbl">${T('debt.pay')}</label><div class="two"><input class="in" id="payAmt" inputmode="decimal" placeholder="0"><button class="btn" data-act="dpay" style="flex:none">${T('debt.payadd')}</button></div>
      <button class="chip" style="margin-top:8px" data-act="dpayfull">${T('debt.payfull')}</button>` : ''}
    ${d.pays.length ? `<label class="lbl">${T('debt.history')}</label>${d.pays.map((p, i) => `<div class="pay"><span>${fmtDay(p.day)}</span><b>${fmtC(p.amt, d.cur)}</b><button class="x" data-act="dpayrm" data-i="${i}">✕</button></div>`).join('')}` : ''}
    <div class="sep"></div>` : ''}
  <div class="seg full">${['owe', 'owed'].map(k => `<button class="${DF.dir === k ? 'on' : ''}" data-act="ddir" data-v="${k}">${T('debt.' + k)}</button>`).join('')}</div>
  <label class="lbl">${T('debt.who')}</label><input class="in" id="dWho" list="dNames" data-dinp="who" value="${esc(DF.who)}"><datalist id="dNames">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
  <label class="lbl">${T('debt.amount')}</label><div class="amtbox sm"><input id="dAmt" data-dinp="amt" inputmode="decimal" placeholder="0" value="${DF.amt}">
    ${hasP ? `<div class="seg"><button class="on">${DF.cur}</button></div>` : `<div class="seg">${['IQD', 'USD'].map(c => `<button class="${DF.cur === c ? 'on' : ''}" data-act="dcur" data-v="${c}">${c}</button>`).join('')}</div>`}</div>
  <div class="two"><div><label class="lbl">${T('debt.due')}</label>${dateField('DF', 'due', DF.due)}</div>
    <div><label class="lbl">${T('debt.note')}</label><input class="in" data-dinp="note" value="${esc(DF.note)}"></div></div>
  <div class="btns">${d ? `<button class="btn danger" data-act="ddel">${T('add.delete')}</button>` : ''}<button class="btn" data-act="dsave">${T('add.save')}</button></div>`;
}
function saveDebt() {
  const who = DF.who.trim(), amt = +DF.amt;
  if (!who) return toast(T('err.name')); if (!(amt > 0)) return toast(T('err.amount'));
  const base = { dir: DF.dir, who, amt, cur: DF.cur, due: DF.due, note: DF.note.trim(), ts: new Date().toISOString() };
  const i = DF.id ? D.findIndex(x => x.id === DF.id) : -1;
  if (i >= 0) D[i] = { ...D[i], ...base }; else D.push({ id: uid(), pays: [], rate: S.rate, ...base });
  closeSheet(); saveD(); renderAll(); buzz(); toast(T('toast.saved'));
}

/* ---------- PDF (white page, theme accent, generous spacing) ---------- */
function pdf() {
  const L = list().filter(e => e.day.startsWith(S.month)).sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : 0);
  if (!L.length) return toast(T('an.none'));
  const tot = sum(L), ct = catTotals(L), ents = Object.entries(ct).sort((a, b) => b[1] - a[1]);
  const A = getComputedStyle(root).getPropertyValue('--accent').trim() || '#0a84ff';
  const [y, m] = S.month.split('-').map(Number), dim = new Date(y, m, 0).getDate(), cur = S.month === ymd(new Date()).slice(0, 7);
  const lim = S.cats.reduce((a, c) => a + (+c.limit || 0), 0);
  const kpi = [[T('stat.total'), money(tot)], [T('stat.avg'), money(tot / (cur ? new Date().getDate() : dim))], [T('stat.count'), nf(L.length)], lim ? [T('pdf.used'), pct(tot / lim)] : [T('an.peak'), esc(catName(ents[0][0]))]];
  const h = `<html dir="${root.dir}" lang="${S.lang}"><head><meta charset="utf-8"><title>Spendly ${S.month}</title><style>
  @page{size:A4;margin:22mm 20mm 24mm}*{box-sizing:border-box}
  body{margin:0;font:12px/1.6 -apple-system,"SF Pro Display","Inter","Segoe UI",Tahoma,sans-serif;color:#14161a;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .hd{display:flex;justify-content:space-between;align-items:center;padding-bottom:18px;border-bottom:3px solid ${A}}
  .br{display:flex;align-items:center;gap:12px}.br b{font-size:22px;font-weight:800;letter-spacing:-.03em}
  .mo{text-align:end}.mo b{display:block;font-size:17px;font-weight:700}.mo span{color:#6b7280}
  .k{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:26px 0 6px}
  .k div{border:1px solid #e5e7eb;border-top:3px solid ${A};border-radius:8px;padding:15px 14px 13px}
  .k small{display:block;color:#6b7280;font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;margin-bottom:5px}.k b{font-size:15px;font-weight:800;letter-spacing:-.02em}
  .sh{display:flex;align-items:center;gap:10px;margin:38px 0 14px;font-size:14px;font-weight:800;letter-spacing:-.01em;break-after:avoid}
  .sh::before{content:"";width:4px;height:17px;border-radius:2px;background:${A}}
  table{width:100%;border-collapse:collapse}thead{display:table-header-group}
  th{padding:11px 14px;background:#f5f6f8;color:#6b7280;font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;text-align:start}
  td{padding:13px 14px;border-bottom:1px solid #eceef1;font-size:11.5px;vertical-align:middle}
  tr{break-inside:avoid;page-break-inside:avoid}.r{text-align:end;white-space:nowrap}
  .bar{height:7px;background:#eceef1;border-radius:4px;overflow:hidden;min-width:80px}.bar i{display:block;height:100%;border-radius:4px}
  .dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:8px}
  .pb{break-before:page;page-break-before:always;margin-top:0}
  .ft{margin-top:34px;padding-top:14px;border-top:1px solid #eceef1;color:#9ca3af;font-size:9.5px;display:flex;justify-content:space-between}</style></head><body>
  <div class="hd"><div class="br"><svg width="36" height="36" viewBox="0 0 120 120"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="30" y1="95" x2="92" y2="25"><stop offset="0" stop-color="#34d399"/><stop offset=".55" stop-color="#a3e635"/><stop offset="1" stop-color="#fbbf24"/></linearGradient></defs><rect x="6" y="6" width="108" height="108" rx="28" fill="#10161a"/><path d="M80 38C76 28 44 26 42 44C40 58 60 58 66 62C84 70 80 94 56 94C44 94 36 88 34 80" fill="none" stroke="url(#g)" stroke-width="11" stroke-linecap="round"/></svg><b>Spendly</b></div>
    <div class="mo"><b>${monthLabel()}</b><span>${T('pdf.title')}</span></div></div>
  <div class="k">${kpi.map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>
  <div class="sh">${T('pdf.cat')}</div>
  <table><thead><tr><th>${T('pdf.cat')}</th><th></th><th class="r">${T('pdf.amount')}</th><th class="r">%</th><th class="r">${T('pdf.budget')}</th></tr></thead><tbody>
  ${ents.map(([k, v], i) => `<tr><td><span class="dot" style="background:${COL[i % 9]}"></span>${esc(catIcon(k))} ${esc(catName(k))}</td><td style="width:24%"><div class="bar"><i style="width:${v / tot * 100}%;background:${COL[i % 9]}"></i></div></td><td class="r"><b>${money(v)}</b></td><td class="r">${pct(v / tot)}</td><td class="r">${limitOf(k) ? money(limitOf(k)) : '—'}</td></tr>`).join('')}</tbody></table>
  <div class="sh ${L.length > 12 || ents.length > 7 ? 'pb' : ''}">${T('an.tx')}</div>
  <table><thead><tr><th>${T('pdf.date')}</th><th>${T('pdf.desc')}</th><th>${T('pdf.cat')}</th><th class="r">${T('pdf.amount')}</th></tr></thead><tbody>
  ${L.map(e => `<tr><td style="white-space:nowrap">${fmtDay(e.day)}</td><td>${esc(e.note) || '—'}</td><td>${e.splits.map(sp => esc(spLabel(sp))).join(' + ')}</td><td class="r"><b>${money(e.iqd)}</b></td></tr>`).join('')}</tbody></table>
  <div class="ft"><span>${T('pdf.gen')}</span><span>${fmtDay(ymd(new Date()))}</span></div></body></html>`;
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0'; document.body.append(f);
  f.contentDocument.write(h); f.contentDocument.close();
  setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 3000); }, 350);
}

/* ---------- backup ---------- */
function backup() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ v: 4, prefs: JSON.parse(localStorage.getItem('prefs') || '{}'), x: X, d: D, w: W })], { type: 'application/json' }));
  a.download = 'spendly-backup-' + ymd(new Date()) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
async function restoreFile(f) {
  try {
    const d = JSON.parse(await f.text()); if (!Array.isArray(d.x)) throw 0;
    const m = new Map(X.map(e => [e.id, e]));
    d.x.forEach(({ receipt, ...e }) => { const l = m.get(e.id); if (!l || new Date(e.ts) > new Date(l.ts)) m.set(e.id, e); });
    X = [...m.values()]; const p = d.prefs || {};
    if (Array.isArray(d.w)) { const wm = new Map(W.map(e => [e.id, e])); d.w.forEach(e => { const l = wm.get(e.id); if (!l || new Date(e.ts) > new Date(l.ts)) wm.set(e.id, e); }); W = [...wm.values()]; saveW(); }
    if (Array.isArray(d.d)) { const dm = new Map(D.map(e => [e.id, e])); d.d.forEach(e => { const l = dm.get(e.id); if (!l || new Date(e.ts) > new Date(l.ts)) dm.set(e.id, e); }); D = [...dm.values()]; saveD(); }
    if (p.cats) S.cats = p.cats; else if (p.limits) S.cats.forEach(c => { c.limit = p.limits[c.id] ?? c.limit; });
    if (p.rate) S.rate = p.rate; if (p.period) S.period = p.period; if ('autoYear' in p) S.autoYear = !!p.autoYear;
    savePrefs(); saveX(); renderAll(); toast(T('bk.done'));
  } catch { toast(T('bk.bad')); }
}

/* ---------- actions ---------- */
function go(v) {
  S.view = v; const nb = $(`.dock-btn[data-view="${v === 'history' ? 'settings' : v}"]`);
  $$('.dock-btn').forEach(b => b.classList.toggle('active', b === nb)); $$('.view').forEach(x => x.classList.toggle('active', x.id === 'view-' + v));
  enter(v); renderAll(); $('.window').scrollTo({ top: 0 });
}
const A = {
  nav(el) { go(el.dataset.view); },
  hist() { go('history'); },
  hback() { go('settings'); },
  add() { S.view === 'debts' ? openDebt() : openSheet(); },
  hsel() { S.sel = !S.sel; S.picked.clear(); renderHistory(); },
  hpick(el) { const id = el.dataset.id; S.picked.has(id) ? S.picked.delete(id) : S.picked.add(id); drawHList(); },
  hall() { const items = histItems(); S.picked = S.picked.size === items.length ? new Set() : new Set(items.map(e => e.id)); drawHList(); },
  hbulk() { const ids = [...S.picked]; if (!ids.length) return; S.sel = false; S.picked = new Set(); delTx(ids); },
  hdel(el) { const r = el.closest('.hr'); r?.classList.add('out'); setTimeout(() => delTx([el.dataset.id]), RM ? 0 : 200); },
  hmore() { S.hlimit += 60; drawHList(); },
  addmoney() { openIncome(); },
  irow(el) { openIncome(el.dataset.id); },
  idel(el) { const r = el.closest('.hr'); r?.classList.add('out'); setTimeout(() => delInc(el.dataset.id), RM ? 0 : 200); },
  idelsheet() { const id = IF.id; closeSheet(); delInc(id); },
  icur(el) { const to = el.dataset.v; if (to === IF.cur) return; if (+IF.amt) IF.amt = to === 'USD' ? +(IF.amt / S.rate).toFixed(2) : Math.round(IF.amt * S.rate); IF.cur = to; drawIncome(); },
  isave: saveIncome,
  htab(el) { S.htab = el.dataset.v; S.sel = false; S.picked.clear(); renderHistory(); },
  newperiod() { openPeriod(); },
  pmode(el) { PF.mode = el.dataset.v; drawPeriod(); },
  pgo: startPeriod,
  autoyear(el) { S.autoYear = el.dataset.v === 'true'; savePrefs(); S.shown = 0; renderAll(); },
  godebts() { go('debts'); },
  debt(el) { openDebt(el.dataset.id); },
  dfilter(el) { S.dfilter = el.dataset.v; renderDebts(); },
  ddir(el) { DF.dir = el.dataset.v; drawDebt(); },
  dcur(el) { const to = el.dataset.v; if (to === DF.cur) return; if (DF.amt !== '' && +DF.amt) DF.amt = to === 'USD' ? +(DF.amt / S.rate).toFixed(2) : Math.round(DF.amt * S.rate); DF.cur = to; drawDebt(); },
  dsave: saveDebt,
  ddel() { const id = DF.id; closeSheet(); D = D.filter(d => d.id !== id); saveD(); renderAll(); toast(T('toast.deleted')); },
  dpay() { const d = D.find(x => x.id === DF.id); let v = +$('#payAmt').value; if (!(v > 0)) return toast(T('err.amount')); v = Math.min(v, left(d));
    d.pays.push({ id: uid(), day: ymd(new Date()), amt: v }); d.ts = new Date().toISOString(); saveD(); renderAll(); drawDebt(); buzz(); toast(left(d) ? T('debt.recorded') : T('debt.cleared')); },
  dpayfull() { const d = D.find(x => x.id === DF.id); $('#payAmt').value = left(d); },
  dpayrm(el) { const d = D.find(x => x.id === DF.id); d.pays.splice(+el.dataset.i, 1); d.ts = new Date().toISOString(); saveD(); renderAll(); drawDebt(); },
  row(el) { openSheet(el.dataset.id); },
  lang(el) { S.lang = el.dataset.v; savePrefs(); applyLang(); },
  theme(el) { S.theme = el.dataset.v; savePrefs(); applyTheme(true); renderSettings(); buzz(); },
  disp(el) { S.disp = el.dataset.v; savePrefs(); S.shown = 0; renderAll(); },
  month(el) { const [y, m] = S.month.split('-').map(Number); S.month = ymd(new Date(y, m - 1 + +el.dataset.d, 1)).slice(0, 7); S.hl = null; S.day = null; enter('analytics'); renderAnalytics(); },
  wday(el) { S.wday = +el.dataset.i; $$('.wd').forEach((b, i) => b.classList.toggle('sel', i === S.wday)); const x = S.wk[S.wday], r = $('#wkR');
    if (x && r) r.innerHTML = `<span>${esc(x.wl)} · ${fmtDay(x.k)}</span><b>${money(x.v)}</b>`; },
  achart(el) { S.achart = el.dataset.v; renderAnalytics(); },
  seg(el) { S.hl = S.hl === el.dataset.k ? null : el.dataset.k; renderAnalytics(); },
  day(el) { S.day = S.month + '-' + String(el.dataset.d).padStart(2, '0'); renderAnalytics(); },
  pdf, backup, restore() { $('#restoreIn').click(); },
  addcat() { const n = $('#cn').value.trim(); if (!n) return toast(T('err.name'));
    S.cats.push({ id: uid(), ic: $('#ci').value.trim() || '🏷️', name: n, limit: Math.max(0, +$('#cl').value || 0) }); savePrefs(); renderAll(); },
  cup(el) { const i = S.cats.findIndex(c => c.id === el.dataset.id); if (i > 0) { [S.cats[i - 1], S.cats[i]] = [S.cats[i], S.cats[i - 1]]; savePrefs(); renderAll(); } },
  cdown(el) { const i = S.cats.findIndex(c => c.id === el.dataset.id); if (i >= 0 && i < S.cats.length - 1) { [S.cats[i + 1], S.cats[i]] = [S.cats[i], S.cats[i + 1]]; savePrefs(); renderAll(); } },
  cexp(el) { S.openCat = S.openCat === el.dataset.id ? null : el.dataset.id; renderSettings(); },
  addsub(el) { const c = catById(el.dataset.id), box = el.closest('.subed'), n = box.querySelector('[data-san]').value.trim(); if (!c || !n) return toast(T('err.name'));
    (c.subs = c.subs || []).push({ id: uid(), ic: box.querySelector('[data-sai]').value.trim() || '•', name: n }); savePrefs(); renderSettings(); },
  delsub(el) { const c = catById(el.dataset.id); if (c) { c.subs = (c.subs || []).filter(x => x.id !== el.dataset.sid); savePrefs(); renderSettings(); } },
  cal(el) { const h = el.parentElement.querySelector('.dhid'); try { h.showPicker(); } catch { h.click(); } },
  delcat(el) { if (S.cats.length > 1) { S.cats = S.cats.filter(c => c.id !== el.dataset.id); savePrefs(); renderAll(); } },
  /* sheet */
  close: closeSheet, fsave: saveSheet,
  fdel() { const id = F.id; closeSheet(); delTx([id]); },
  cur(el) { const to = el.dataset.v; if (to === F.cur) return; const k = to === 'USD' ? 1 / S.rate : S.rate, r = v => v === '' ? '' : (to === 'USD' ? +(v * k).toFixed(2) : Math.round(v * k));
    F.amt = r(F.amt); F.lines.forEach(l => l.amt = r(l.amt)); F.cur = to; drawSheet(); },
  fcat(el) { const id = el.dataset.v, c = catById(id); F.cat = id; F.sub = null; F.open = (c?.subs || []).length ? (F.open === id ? null : id) : null; drawSheet(); },
  fsub(el) { F.sub = F.sub === el.dataset.v ? null : el.dataset.v; drawSheet(); },
  fnew() { F.newCat = !F.newCat; drawSheet(); },
  fcatadd() { const n = $('#fcn').value.trim(); if (!n) return toast(T('err.name'));
    const c = { id: uid(), ic: $('#fci').value.trim() || '🏷️', name: n, limit: 0 }; S.cats.push(c); savePrefs(); F.cat = c.id; F.sub = null; F.open = null; F.newCat = false; drawSheet(); renderSettings(); },
  split() { F.split = !F.split; if (F.split && F.amt) { F.lines[0].amt = F.amt; F.lines[0].cat = encCat(F.cat, F.sub); } drawSheet(); },
  addline() { F.lines.push({ cat: S.cats[0].id, amt: '' }); drawSheet(); },
  rmline(el) { if (F.lines.length > 1) F.lines.splice(+el.dataset.i, 1); drawSheet(); }
};
const C = {
  rate(el) { S.rate = +el.value > 0 ? +el.value : 1480; savePrefs(); renderAll(); },
  limit(el) { const c = catById(el.dataset.id); if (c) c.limit = Math.max(0, +el.value || 0); savePrefs(); renderHome(); },
  cname(el) { const c = catById(el.dataset.id); if (c && el.value.trim()) c.name = el.value.trim(); savePrefs(); renderHome(); renderAnalytics(); },
  sname(el) { const c = catById(el.dataset.id), sb = c?.subs?.find(x => x.id === el.dataset.sid); if (sb && el.value.trim()) sb.name = el.value.trim(); savePrefs(); },
  sic(el) { const c = catById(el.dataset.id), sb = c?.subs?.find(x => x.id === el.dataset.sid); if (sb) sb.ic = el.value.trim() || '•'; savePrefs(); },
  cic(el) { const c = catById(el.dataset.id); if (c) c.ic = el.value.trim() || '✨'; savePrefs(); renderHome(); renderAnalytics(); },
};
document.addEventListener('click', e => {
  if (e.target.id === 'sheetBg') return closeSheet();
  const el = e.target.closest('[data-act]'); if (el) A[el.dataset.act]?.(el, e);
});
document.addEventListener('change', e => {
  const h = e.target.closest('.dhid');
  if (h) { const t = h.parentElement.querySelector('[data-dt]'), [tg, key] = t.dataset.dt.split('.'), obj = dtObj(tg); if (obj && h.value) { obj[key] = h.value; t.value = h.value.replace(/-/g, '/'); t.classList.remove('bad'); if (tg === 'PF') drawPeriod(); } return; }
  const el = e.target.closest('[data-chg]'); if (el) C[el.dataset.chg]?.(el);
});
document.addEventListener('pointerdown', e => {
  const t = e.target.closest('.btn,.chip,.fab,.dock-btn,.addm,.newp'); if (!t || RM) return;
  const r = t.getBoundingClientRect(), d = Math.max(r.width, r.height) * 1.6, sp = document.createElement('span');
  sp.className = 'rip'; sp.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  t.append(sp); setTimeout(() => sp.remove(), 650);
});
document.addEventListener('input', e => {
  const il = e.target.closest('[data-iinp]');
  if (il && IF) { IF[il.dataset.iinp] = il.value; if (il.dataset.iinp === 'amt') $('#iEq').textContent = incEq(); return; }
  const dt = e.target.closest('[data-dt]');
  if (dt) { const [tg, key] = dt.dataset.dt.split('.'), obj = dtObj(tg); if (!obj) return; dt.value = fmtDigits(dt.value);
    const ok = dateOk(dt.value); dt.classList.toggle('bad', dt.value.length === 10 && !ok);
    if (ok) { obj[key] = dt.value.replace(/\//g, '-'); dt.parentElement.querySelector('.dhid').value = obj[key]; if (tg === 'PF') drawPeriod(); } else if (!dt.value && key === 'due') obj.due = '';
    return; }
  const hq = e.target.closest('[data-hq]'); if (hq) { S.q = hq.value; S.hlimit = 60; drawHList(); return; }
  const dl = e.target.closest('[data-dinp]'); if (dl && DF) { DF[dl.dataset.dinp] = dl.value; return; }
  const el = e.target.closest('[data-inp]'); if (!el || !F) return; const v = el.value, i = +el.dataset.i;
  ({ amt() { F.amt = v; }, note() { F.note = v; }, day() { F.day = v; }, lcat() { F.lines[i].cat = v; }, lamt() { F.lines[i].amt = v; $('#fAmt').value = formTotal() || ''; } })[el.dataset.inp]?.();
  $('#fEq').textContent = eqText();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && (F || DF || IF || PF)) closeSheet();
  else if (e.key === 'Enter' && F && e.target.matches('#fAmt,[data-inp="note"]')) saveSheet();
  else if (e.key.toLowerCase() === 'n' && !F && !DF && !IF && !PF && !e.target.matches('input,select,textarea') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); A.add(); }
});
$('#restoreIn').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) restoreFile(f); });

/* ---------- boot ---------- */
const intro = $('#intro');
const endIntro = () => { intro.classList.add('out'); setTimeout(() => intro.remove(), 800); enter('home'); $('.fab').classList.add('pop'); };
function buildMoney() {
  const box = $('#money'); if (!box) return; let h = '';
  [[-150, -120], [140, -110], [-175, 10], [165, 25], [-105, 125], [115, 130], [-35, -175], [45, -165], [0, 155]].forEach(([x, y], i) => {
    h += `<i class="${i % 4 === 2 ? 'cardp' : 'note'} burst" style="--bx:${x}px;--by:${y}px;--d:${(1.5 + i * .05).toFixed(2)}s;--r:${(i % 2 ? 1 : -1) * (110 + i * 22)}deg"></i>`; });
  box.innerHTML = h;
}
if (sessionStorage.getItem('intro') || RM) { intro.remove(); $('.fab').classList.add('pop'); }
else { sessionStorage.setItem('intro', 1); buildMoney(); setTimeout(endIntro, 4200); intro.onclick = endIntro; }
applyTheme(); applyLang(); if (!$('#intro')) enter('home');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
