// DR.UR © 2026 — جميع الحقوق محفوظة. ملكية خاصة، انظر LICENSE.
// الرسوم والأيقونات: مشهد العيادة، الضرس الذهبي، أيقونات الواجهة
import { icon } from './icons.js';
export { icon };
export const VF = `<span class="vf" role="img" aria-label="طبيب موثّق">${icon('badgeCheck', 'ic')}</span>`;
export const IC = { pin: icon('mapPin'), gps: icon('gps'), up: icon('upload'), lock: icon('lock') };
export const BI = { '': icon('stethoscope', 'bi'), map: icon('mapPin', 'bi'), cases: icon('compare', 'bi'), minute: icon('clock', 'bi'), admin: icon('shield', 'bi'), dash: icon('layout', 'bi'), login: icon('logIn', 'bi'), my: icon('calendarCheck', 'bi') };
export const IX = { wa: icon('message'), call: icon('phone'), link: icon('shield'), home: icon('home'), user: icon('circleUser'), bag: icon('briefcase'), pin: icon('mapPin'), empty: icon('empty', 'ei') };
export const ZIG='<svg viewBox="0 0 320 60" preserveAspectRatio="none" style="width:100%;height:100%"><g fill="none" stroke="#0C7A71" stroke-width="1.5"><rect x="40" y="46" width="240" height="14"/><rect x="80" y="32" width="160" height="14"/><rect x="115" y="18" width="90" height="14"/><rect x="140" y="6" width="40" height="12"/></g></svg>';
export const SCENE=`<div class="scene" aria-hidden="true"><svg viewBox="0 0 1600 600" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="scg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12395A"/><stop offset="1" stop-color="#071A28"/></linearGradient><filter id="bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter><filter id="bl2"><feGaussianBlur stdDeviation="16"/></filter><radialGradient id="lamp"><stop offset="0" stop-color="#DDEBFF" stop-opacity=".9"/><stop offset="1" stop-color="#DDEBFF" stop-opacity="0"/></radialGradient></defs>
<rect width="1600" height="600" fill="url(#scg)"/>
<g filter="url(#bl2)" opacity=".55"><rect x="60" y="60" width="380" height="230" rx="10" fill="#2D6A96"/><rect x="1180" y="40" width="300" height="210" rx="10" fill="#2A5F88"/></g>
<g filter="url(#bl)" opacity=".7"><ellipse cx="360" cy="70" rx="120" ry="14" fill="#BFD8F2"/><ellipse cx="820" cy="58" rx="90" ry="12" fill="#BFD8F2"/><ellipse cx="1260" cy="66" rx="110" ry="13" fill="#BFD8F2"/>
<rect x="470" y="170" width="70" height="200" rx="8" fill="#355E80"/><rect x="560" y="200" width="54" height="170" rx="8" fill="#2E5574"/><rect x="1330" y="250" width="200" height="140" rx="10" fill="#244A68"/><rect x="1360" y="200" width="40" height="60" rx="6" fill="#4A7698"/><rect x="1420" y="190" width="30" height="70" rx="6" fill="#4A7698"/>
<path d="M650 470C700 380 760 330 840 320L960 318C990 318 1000 340 990 360L930 420 1060 420C1100 420 1120 450 1110 480L1090 520H700Z" fill="#2B5F86"/><path d="M820 320L770 190C765 175 780 165 795 170L860 300Z" fill="#2F668F"/><rect x="860" y="520" width="80" height="60" fill="#1D4562"/><path d="M1000 300C1040 260 1100 250 1150 270" stroke="#3B6E95" stroke-width="16" fill="none"/><circle cx="1160" cy="280" r="34" fill="#9FC3E4" opacity=".8"/></g>
<g filter="url(#bl2)"><circle cx="1160" cy="280" r="70" fill="url(#lamp)"/><circle cx="360" cy="80" r="90" fill="url(#lamp)" opacity=".5"/><circle cx="1260" cy="70" r="90" fill="url(#lamp)" opacity=".5"/></g>
<g fill="#CFE3FF" opacity=".18" filter="url(#bl)"><circle cx="200" cy="420" r="26"/><circle cx="1480" cy="420" r="30"/><circle cx="1000" cy="140" r="18"/><circle cx="620" cy="110" r="22"/></g></svg></div>`;
export function smile(k){
  const before=k.endsWith('-b'),kind=k.split('-')[0];
  const shade=kind==='white'&&before?'#e2c98a':'#fbfaf3',edge=kind==='white'&&before?'#c8ab63':'#dcd9cc';
  const W=[30,34,38,46,46,38,34,30],off=[0,6,-8,4,-6,9,-5,3],rot=[0,8,-10,6,-7,11,-6,4];let x=200-W.reduce((a,b)=>a+b+3,0)/2,up='',lo='';
  W.forEach((w,i)=>{const dy=kind==='ortho'&&before?off[i]:0,r=kind==='ortho'&&before?rot[i]:0,h=i>2&&i<5?78:i>1&&i<6?70:62;
    up+=kind==='implant'&&before&&i===5?`<rect x="${x}" y="68" width="${w}" height="${h-18}" rx="10" fill="#4a1622"/>`:`<rect x="${x}" y="${66+dy}" width="${w}" height="${h}" rx="11" fill="${shade}" stroke="${edge}" stroke-width="2" transform="rotate(${r} ${x+w/2} ${66+h/2})"/>`;x+=w+3});
  x=200-W.slice(1,7).reduce((a,b)=>a+b*.8+3,0)/2;
  W.slice(1,7).forEach((w0,i)=>{const w=w0*.8,dy=kind==='ortho'&&before?off[i+1]*.7:0;lo+=`<rect x="${x}" y="${164-dy}" width="${w}" height="44" rx="9" fill="${shade}" stroke="${edge}" stroke-width="2"/>`;x+=w+3});
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f4dcd3"/><path d="M40 150C90 40 310 40 360 150C310 270 90 270 40 150Z" fill="#c94f6b"/><path d="M62 150C110 70 290 70 338 150C290 240 110 240 62 150Z" fill="#3b0d18"/><path d="M70 120C120 62 280 62 330 120L330 92C280 52 120 52 70 92Z" fill="#e47a91"/>${up}${lo}</svg>`;
}
let toothN=0;
export function tooth3D(){const n=++toothN,g=k=>k+n;return`<svg viewBox="0 0 420 380" role="img" aria-label="ضرس لامع بحلقة ذهبية"><defs>
<radialGradient id="${g('en')}" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#EEF3F8"/><stop offset=".8" stop-color="#B9C9D8"/><stop offset="1" stop-color="#8FA5BA"/></radialGradient>
<linearGradient id="${g('rg')}" x1="0" x2="1"><stop offset="0" stop-color="#8A6420"/><stop offset=".25" stop-color="#F6DC9A"/><stop offset=".5" stop-color="#C99A3E"/><stop offset=".75" stop-color="#FFF2C8"/><stop offset="1" stop-color="#9C7428"/></linearGradient>
<radialGradient id="${g('hal')}"><stop offset="0" stop-color="#6FA8D6" stop-opacity=".45"/><stop offset="1" stop-color="#6FA8D6" stop-opacity="0"/></radialGradient>
<filter id="${g('gl')}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="${g('top')}"><rect x="-100" y="-100" width="620" height="315"/></clipPath><clipPath id="${g('bot')}"><rect x="-100" y="215" width="620" height="300"/></clipPath></defs>
<circle cx="210" cy="180" r="170" fill="url(#${g('hal')})"/>
<g transform="rotate(-14 210 215)" filter="url(#${g('gl')})" clip-path="url(#${g('top')})"><ellipse cx="210" cy="215" rx="185" ry="50" fill="none" stroke="url(#${g('rg')})" stroke-width="5"/><ellipse cx="210" cy="215" rx="196" ry="56" fill="none" stroke="#F3D892" stroke-width="1.2" opacity=".55"/></g>
<g class="floaty"><g transform="translate(47.5 22) scale(1.25)"><path fill="url(#${g('en')})" d="M60 40C60 10 110 5 130 20C150 5 200 10 200 40C205 80 190 110 185 150C180 190 170 215 155 215C140 215 140 160 130 160C120 160 120 215 105 215C90 215 80 190 75 150C70 110 55 80 60 40Z"/>
<path d="M80 52C84 28 108 22 122 34" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".95"/><path d="M168 30C186 34 194 48 192 66" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M174 100C178 140 168 175 160 200" stroke="#7E94AA" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/></g></g>
<g transform="rotate(-14 210 215)" filter="url(#${g('gl')})" clip-path="url(#${g('bot')})"><ellipse cx="210" cy="215" rx="185" ry="50" fill="none" stroke="url(#${g('rg')})" stroke-width="5"/><ellipse class="ring-run" cx="210" cy="215" rx="185" ry="50" fill="none" stroke="#FFF6D6" stroke-width="2.2" stroke-dasharray="60 1140" stroke-linecap="round"/><ellipse cx="210" cy="215" rx="196" ry="56" fill="none" stroke="#F3D892" stroke-width="1.2" opacity=".55"/></g>
<g fill="#F6DC9A"><circle cx="58" cy="236" r="3"/><circle cx="372" cy="178" r="2.5"/><path d="M350 70l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" opacity=".9"/></g></svg>`}
export function safeImg(v){v=String(v||'');if(v.startsWith('demo:'))return'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(smile(v.slice(5)));if(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v))return v;if(/^https:\/\/[^\s"'<>]+$/.test(v))return v.replace(/&/g,'&amp;').replace(/"/g,'&quot;');if(/^blob:/.test(v))return v;return''}
export const emptyBox = (t, extra = '', ic = 'empty') => `<div class="empty"><span class="eiw">${icon(ic, 'ei')}</span><span>${t}</span>${extra}</div>`;
export const IB = { bell: icon('bell'), sun: icon('sun'), moon: icon('moon'), cal: icon('calendar'), star: icon('star'), share: icon('share'), doc: icon('doc') };
/** ضرس الواجهة v5.5: مينا لامعة + جذور + هالة تركواز + خط مسح يشبه الأشعة (يتوقف مع «تقليل الحركة») */
export function heroTooth() {
  return `<svg class="tooth" viewBox="0 0 300 330" aria-hidden="true"><defs>
<radialGradient id="ht-halo" cx="50%" cy="46%" r="50%"><stop offset="0" stop-color="#35C7BB" stop-opacity=".45"/><stop offset=".55" stop-color="#35C7BB" stop-opacity=".1"/><stop offset="1" stop-color="#35C7BB" stop-opacity="0"/></radialGradient>
<linearGradient id="ht-en" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#E9EEF0"/><stop offset="1" stop-color="#AEBFC6"/></linearGradient>
<linearGradient id="ht-rt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCE5E8"/><stop offset="1" stop-color="#7F98A2"/></linearGradient>
<linearGradient id="ht-rim" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#5BE3D6"/><stop offset=".45" stop-color="#5BE3D6" stop-opacity="0"/></linearGradient>
<linearGradient id="ht-scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5BE3D6" stop-opacity="0"/><stop offset=".5" stop-color="#5BE3D6" stop-opacity=".55"/><stop offset="1" stop-color="#5BE3D6" stop-opacity="0"/></linearGradient>
<clipPath id="ht-clip"><path d="M72 110C72 64 116 48 142 70C147 74 153 74 158 70C184 48 228 64 228 110C228 142 220 160 210 176C214 200 208 250 196 284C190 300 176 300 174 282C171 258 168 232 160 222C154 216 146 216 140 222C132 232 129 258 126 282C124 300 110 300 104 284C92 250 86 200 90 176C80 160 72 142 72 110Z"/></clipPath></defs>
<circle cx="150" cy="158" r="150" fill="url(#ht-halo)"/>
<g stroke="#5BE3D6" stroke-opacity=".14"><path d="M20 70H280M20 130H280M20 190H280M20 250H280"/><path d="M60 20V310M150 20V310M240 20V310"/></g>
<path d="M92 168C86 200 92 250 104 284C110 300 124 300 126 282C129 258 132 232 140 222C146 216 154 216 160 222C168 232 171 258 174 282C176 300 190 300 196 284C208 250 214 200 208 168Z" fill="url(#ht-rt)"/>
<path d="M72 110C72 64 116 48 142 70C147 74 153 74 158 70C184 48 228 64 228 110C228 142 220 160 210 176C196 190 104 190 90 176C80 160 72 142 72 110Z" fill="url(#ht-en)"/>
<path d="M72 110C72 64 116 48 142 70C147 74 153 74 158 70C184 48 228 64 228 110C228 142 220 160 210 176" fill="none" stroke="url(#ht-rim)" stroke-width="3"/>
<path d="M98 92C104 74 124 68 136 78" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>
<g clip-path="url(#ht-clip)"><rect class="scanl" x="60" y="40" width="180" height="46" fill="url(#ht-scan)"/></g>
<ellipse cx="150" cy="318" rx="70" ry="8" fill="#000" opacity=".3"/></svg>`;
}
