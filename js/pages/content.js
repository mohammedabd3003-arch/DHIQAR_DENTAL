// DR.UR © 2026 — جميع الحقوق محفوظة.
// معرض الحالات السريرية + «دقيقة من صحتك» (المحتوى المنشور فقط — لا محتوى وهمي)
import { $, $$, esc, setApp, setMeta, dayLabel } from '../core/util.js';
import { icon } from '../core/icons.js';
import { S, loadPublic } from '../core/state.js';
import { emptyBox } from '../core/art.js';
import { tile, bindTiles } from '../components/doctor.js';

export async function pageCases() {
  setMeta('الحالات السريرية', 'حالات قبل وبعد من أطباء معتمدين، تُنشر بموافقة المرضى وبعد مراجعة الإدارة.');
  setApp(`<section class="band"><div class="wrap"><span class="eyebrow">${icon('compare')}معرض الحالات</span>
    <div class="sec-head" style="margin-top:8px"><div><h1 style="font-size:clamp(28px,4vw,40px)">الحالات السريرية</h1>
    <p>نتائج حقيقية من أطباء معتمدين. كل حالة تُنشر بموافقة موثّقة من المريض، دون اسمه أو وجهه، وبعد مراجعة إدارة DR.UR. اسحب على الصورة لمقارنة قبل وبعد.</p></div></div>
    <nav class="chips scroll" style="padding:0 0 16px;border:0" aria-label="التصنيف" id="ccat"></nav>
    <div class="feed" id="cfeed">${'<div class="sk" style="height:220px"></div>'.repeat(4)}</div></div></section>`);
  await loadPublic();
  const all = await S.api.latestCases(120).catch(() => S.latest || []);
  const cats = [...new Set(all.map(c => c.cat).filter(Boolean))];
  let cur = '';
  const draw = () => {
    const L = cur ? all.filter(c => c.cat === cur) : all;
    $('#cfeed').innerHTML = L.length ? L.map(c => tile(c, S.docs.find(d => d.id === c.doctor_id))).join('') : emptyBox('لم تُنشر حالات بعد.');
    bindTiles($('#cfeed'), L);
  };
  $('#ccat').innerHTML = cats.length ? `<button class="chip on" data-c="">الكل</button>${cats.map(c => `<button class="chip" data-c="${esc(c)}">${esc(c)}</button>`).join('')}` : '';
  $$('#ccat .chip').forEach(b => b.onclick = () => { cur = b.dataset.c; $$('#ccat .chip').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  draw();
}

export const tipCard = t => `<article class="tip">${t.image_url && /^https:\/\//.test(t.image_url) ? `<img src="${esc(t.image_url)}" alt="" loading="lazy">` : ''}
  <div class="tmeta">${t.category ? `<span class="tag">${esc(t.category)}</span>` : ''}<span>${dayLabel(t.created_at)}</span></div>
  <h3>${esc(t.title)}</h3><p>${esc(t.body)}</p>
  ${t.source_title || t.reviewer_name ? `<div class="tsrc">${t.source_title ? `المصدر: ${t.source_url && /^https?:\/\//.test(t.source_url) ? `<a href="${esc(t.source_url)}" target="_blank" rel="noopener">${esc(t.source_title)}</a>` : esc(t.source_title)}` : ''}${t.source_title && t.reviewer_name ? ' · ' : ''}${t.reviewer_name ? `المراجعة العلمية: ${esc(t.reviewer_name)}` : ''}</div>` : ''}</article>`;

export async function pageMinute() {
  setMeta('دقيقة من صحتك', 'نصائح قصيرة للعناية بالفم والأسنان تنشرها إدارة DR.UR مع مصادرها.');
  setApp(`<section class="band"><div class="wrap"><div class="dm-head"><span class="clock">1:00</span><div><span class="eyebrow">${icon('clock')}دقيقة من صحتك</span>
    <h1 style="font-size:clamp(28px,4vw,40px);margin-top:4px">دقيقة من صحتك</h1></div></div>
    <p style="color:var(--muted);max-width:62ch;margin:14px 0 26px">نصائح قصيرة تُقرأ في دقيقة، مع المصدر العلمي واسم من راجعها. هي للتوعية فقط ولا تغني عن زيارة طبيب الأسنان.</p>
    <div class="tips" id="mlist">${'<div class="sk" style="height:160px"></div>'.repeat(3)}</div></div></section>`);
  await loadPublic();
  const T = await S.api.tips().catch(() => S.tips || []);
  $('#mlist').innerHTML = T.length ? T.map(tipCard).join('') : emptyBox('لم تُنشر نصائح بعد.');
}
