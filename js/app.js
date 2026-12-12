// DR.UR © 2026 — جميع الحقوق محفوظة. هذا الكود ملكية خاصة (انظر LICENSE).
// نقطة البداية: شاشة الافتتاح، اختيار المسار، التوجيه، الشريط العلوي والسفلي، الإشعارات، السمة، تحديث التطبيق
import { $, $$, esc, toast, toastAction, setApp, setDact, wrapMsg, closeModal, openModal, setMeta, store, ago, errMsg } from './core/util.js';
import { S, isStaff, myTokens } from './core/state.js';
import { BI, IB, IX, emptyBox } from './core/art.js';
import { icon } from './core/icons.js';
import { killMaps } from './core/maps.js';
import { Live } from './services/live.js';
import { Demo } from './services/demo.js';
import { isNative, initNative, statusBar } from './core/native.js';
import { pageHome, readQuery } from './pages/home.js';
import { pageMap } from './pages/map.js';
import { pageDoctor } from './pages/doctor.js';
import { pageTrack, pageMy } from './pages/booking.js';
import { pageLogin, pageNewPass } from './pages/auth.js';
import { pageWelcome, pageJoin, pageTrackLookup } from './pages/welcome.js';

export const VERSION = '5.6.0';
const cfg = window.BASMA_CONFIG || {};
const LIVE = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
S.api = LIVE ? Live(cfg) : Demo();

/* ---------- السمة ---------- */
function applyTheme(t, save) { document.documentElement.dataset.theme = t; if (save) store.set('drur_th', t); const m = document.querySelector('meta[name=theme-color]'); m && m.setAttribute('content', t === 'light' ? '#F8FAFC' : '#0B1220'); statusBar(t); const b = $('#themeBtn'); if (b) { b.innerHTML = t === 'light' ? IB.moon : IB.sun; b.setAttribute('aria-label', t === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'); } }

/* ---------- التنقل ---------- */
function nav() {
  const r = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
  // كل دور يرى قائمته فقط: المراجع لا يرى أدوات الطبيب أو الإدارة
  const L = [['', 'الأطباء'], ['map', 'الخارطة'], ['cases', 'الحالات'], ['minute', 'دقيقة من صحتك']];
  if (isStaff()) L.push(['admin', 'الإدارة']);
  if (S.me) L.push(S.role === 'patient' ? ['my', 'حجوزاتي'] : ['dash', 'لوحتي']);
  else { if (myTokens().length) L.push(['my', 'حجوزاتي']); L.push(['login', 'دخول']); }
  const on = k => r === k || (k === 'dash' && ['login', 'join'].includes(r)) || (k === '' && ['d', 'spec', 'area'].includes(r));
  $('#nav').innerHTML = L.map(([k, t], i) => `<a href="#/${k}" class="${on(k) ? 'on' : ''} ${i === L.length - 1 ? 'cta' : ''}" ${on(k) ? 'aria-current="page"' : ''}>${i === L.length - 1 ? IX.user : ''}${t}</a>`).join('');
  const short = { '': 'الأطباء', map: 'الخارطة', cases: 'الحالات', minute: 'دقيقة', admin: 'الإدارة', dash: 'لوحتي', login: 'دخول', my: 'حجوزاتي' };
  const BL = L.filter(([k]) => !(k === 'my' && L.some(x => x[0] === 'login')) && !(k === 'minute' && L.length > 5));
  const items = BL.map(([k]) => `<a href="#/${k}" class="${on(k) ? 'on' : ''}" ${on(k) ? 'aria-current="page"' : ''}><i>${BI[k] || BI.dash}</i>${short[k]}</a>`);
  // زر الوسط العائم (مثل «دَفتر»): الطبيب لمواعيده، الإدارة للوحتها، والبقية للبحث والحجز
  const fab = S.role === 'doctor' ? ['#/dash/bookings', 'مواعيدي', 'calendarCheck'] : isStaff() ? ['#/admin', 'الإدارة', 'shield'] : ['#/find', 'ابحث واحجز', 'search'];
  items.splice(Math.ceil(items.length / 2), 0, `<a href="${fab[0]}" class="fab" aria-label="${fab[1]}">${icon(fab[2])}</a>`);
  $('#bnav').innerHTML = items.join('');
  // صفحة داخلية = ليست من أقسام الشريط السفلي: يظهر زر الرجوع ويختفي الشريط السفلي
  const root = r === '' || BL.some(([k]) => k === r), inner = !root && !(r === 'welcome' && navDepth() <= 1);
  $('#backBtn').hidden = !inner || r === 'welcome' && navDepth() <= 1; document.body.classList.toggle('inner', !root);
  $('#bell').hidden = !S.me;
  // زر «طريقتك»: يرجع لشاشة الاختيار (طبيب / مراجع / ضيف) من أي صفحة
  const PL = { guest: 'ضيف', patient: 'مراجع', doctor: 'طبيب' }, RL = { patient: 'مراجع', doctor: 'طبيب', moderator: 'مشرف', admin: 'مدير', super_admin: 'مدير' };
  const lbl = S.me ? (RL[S.role] || 'حسابي') : (PL[store.get('drur_path', '')] || 'اختر');
  const pb = $('#pathBtn'); if (pb) { $('#pathLbl').textContent = lbl; pb.classList.toggle('on', r === 'welcome'); pb.title = 'أنت الآن: ' + lbl + ' — اضغط للتغيير'; }
}

/* ---------- الرجوع: يعمل مع زر الهاتف والمتصفح ---------- */
// كل صفحة داخل التطبيق تحمل عمقها في history.state، فنعرف إن كان قبلها صفحة منّا نرجع إليها
const navDepth = () => (history.state && history.state.d) || 1;
function markDepth() { if (!history.state || !history.state.d) { const prev = +sessionStorage.getItem('drur_depth') || 0; try { history.replaceState({ ...(history.state || {}), d: prev + 1 }, ''); } catch { } } try { sessionStorage.setItem('drur_depth', navDepth()); } catch { } }
function goBack() { if (navDepth() > 1) history.back(); else location.replace('#/'); }

/* ---------- الإشعارات ---------- */
async function refreshBell() { if (!S.me) return; try { S.unread = await S.api.unreadCount(); const c = $('#bellCnt'); c.hidden = !S.unread; c.textContent = S.unread > 9 ? '9+' : S.unread; } catch { } }
async function openBell() {
  openModal(`<div class="tx"><div class="sec-head" style="margin-bottom:12px"><h2>الإشعارات</h2><button class="btn sm" id="allr">تعليم الكل كمقروء</button></div><div class="list" id="nl">${'<div class="sk" style="height:60px"></div>'.repeat(3)}</div></div>`);
  let L = []; try { L = await S.api.notifications(); } catch (er) { $('#nl').innerHTML = emptyBox(errMsg(er)); return; }
  $('#nl').innerHTML = L.length ? L.map(n => `<button class="ntf ${n.read_at ? '' : 'unread'}" data-id="${esc(n.id)}" data-l="${esc(n.link || '')}"><b>${esc(n.title)}</b>${n.body ? `<span>${esc(n.body)}</span>` : ''}<span>${ago(n.created_at)}</span></button>`).join('') : emptyBox('لا توجد إشعارات.');
  $$('#nl .ntf').forEach(b => b.onclick = async () => { await S.api.markRead(b.dataset.id); closeModal(); refreshBell(); if (b.dataset.l) location.hash = b.dataset.l; });
  $('#allr').onclick = async () => { await S.api.markAllRead(); closeModal(); refreshBell(); };
}

/* ---------- المستخدم ---------- */
async function refreshUser() { S.me = await S.api.user(); S.role = S.me ? await S.api.role().catch(() => 'patient') : null; nav(); refreshBell(); }

/* ---------- التوجيه ---------- */
async function route() {
  closeModal(); killMaps(); setDact(''); markDepth(); nav();
  const raw = location.hash.replace(/^#\/?/, ''), [path, qs] = raw.split('?'), p = path.split('/').map(decodeURIComponent), params = new URLSearchParams(qs || '');
  try {
    switch (p[0]) {
      case '': if (!raw && !S.me && !store.get('drur_path', '')) return pageWelcome(); readQuery(qs); return await pageHome();
      case 'welcome': return pageWelcome();
      case 'find': { // زر الوسط: افتح الدليل وركّز على البحث
        history.replaceState(history.state, '', '#/'); await pageHome(); nav();
        const q = $('#q'); if (q) { $('#dir')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => q.focus({ preventScroll: true }), 350); }
        return; }
      case 'join': return pageJoin();
      case 'track': return pageTrackLookup(params);
      case 'cases': { const { pageCases } = await import('./pages/content.js'); return await pageCases(); }
      case 'minute': { const { pageMinute } = await import('./pages/content.js'); return await pageMinute(); }
      case 'spec': return await pageHome({ preset: { spec: p[1] || '' } });
      case 'area': return await pageHome({ preset: { area: p[1] || '' } });
      case 'map': return await pageMap();
      case 'd': return await pageDoctor(p[1]);
      case 'b': return await pageTrack(p[1]);
      case 'my': return await pageMy();
      case 'login': return pageLogin(params, refreshUser);
      case 'newpass': return pageNewPass();
      case 'delete-account': { const { pageDeleteAccount } = await import('./pages/account.js'); return pageDeleteAccount(refreshUser); }
      case 'dash': { const { pageDash } = await import('./pages/dash.js'); return await pageDash(p[1], refreshUser); }
      case 'admin': { const { pageAdmin } = await import('./pages/admin.js'); return await pageAdmin(p[1]); }
      default: setMeta('الصفحة غير موجودة'); setApp(`<div class="nf"><b>404</b><h1 style="font-size:26px">الصفحة غير موجودة</h1><p class="hint">ربما تغيّر الرابط.</p><a class="btn pri" href="#/">العودة للدليل</a></div>`);
    }
  } catch (e) { console.error(e); setApp(wrapMsg(`تعذّر تحميل البيانات. ${esc(errMsg(e))} <button class="btn sm" data-reload>إعادة المحاولة</button>`)); }
  finally { hideSplash(); }
}

/* ---------- شاشة الافتتاح: قصيرة، مرة لكل جلسة على الويب ---------- */
const T0 = performance.now();
let splashDone = false;
function hideSplash() {
  if (splashDone) return; splashDone = true; const sp = document.getElementById('splash'); if (!sp) return;
  let seen = false; try { seen = sessionStorage.getItem('drur_splash') === '1'; sessionStorage.setItem('drur_splash', '1'); } catch { }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = seen || reduce ? 0 : Math.max(0, 1100 - (performance.now() - T0));
  setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 500); }, wait);
}

/* ---------- تحديث التطبيق (PWA) ---------- */
function registerSW() {
  // داخل التطبيق لا Service Worker: التحديثات تأتي من المتجر، والملفات مضمّنة أصلاً
  if (isNative || !('serviceWorker' in navigator) || location.protocol !== 'https:') return;
  navigator.serviceWorker.register('sw.js').then(reg => {
    const prompt = w => toastAction('نسخة جديدة من التطبيق جاهزة', 'تحديث', () => w.postMessage('skipWaiting'));
    if (reg.waiting && navigator.serviceWorker.controller) prompt(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) prompt(w); }); });
    setInterval(() => reg.update().catch(() => { }), 30 * 60e3);
  }).catch(() => { });
  let reloaded = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
}

/* ---------- البداية ---------- */
(async () => {
  try { initNative({ isModalOpen: () => $('#modal').classList.contains('on'), closeModal }); } catch (e) { console.error(e); }
  applyTheme(store.get('drur_th', 'light'));
  $('#brandMark').innerHTML = icon('tooth'); $('#backBtn').innerHTML = icon('back'); $('#backBtn').onclick = goBack;
  $('#themeBtn').onclick = () => applyTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light', true);
  $('#bell').onclick = openBell;
  document.addEventListener('click', e => { if (e.target.closest('[data-reload]')) location.reload(); });
  $('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  const off = () => { $('#offline').hidden = navigator.onLine; }; addEventListener('online', off); addEventListener('offline', off); off();
  try { await S.api.init(); }
  catch (e) { console.error(e); hideSplash(); setApp(wrapMsg(`تعذّر الاتصال بالخادم الآن. تحقّق من الإنترنت ثم <button class="btn sm pri" data-reload>أعد المحاولة</button>`)); return; }
  $('#demoBar').hidden = S.api.mode !== 'demo';
  const [lists, settings] = await Promise.all([S.api.lists().catch(() => null), S.api.settings().catch(() => ({}))]);
  if (lists) S.lists = { areas: lists.areas, specs: lists.specs, cats: lists.cats };
  S.settings = settings || {}; const an = S.settings.announcement;
  if (an?.active && an.text) { const e = $('#announce'); e.textContent = an.text; e.hidden = false; }
  await refreshUser();
  S.api.onAuth(async ev => { if (ev === 'PASSWORD_RECOVERY') { location.hash = '#/newpass'; return; } if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') { await refreshUser(); if (ev === 'SIGNED_OUT') S.tab = {}; } });
  addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
  route();
  setInterval(refreshBell, 60e3);
  registerSW();
})();
