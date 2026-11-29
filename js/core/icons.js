// DR.UR © 2026 — جميع الحقوق محفوظة. ملكية خاصة، انظر LICENSE.
// مجموعة أيقونات موحّدة: خط واحد (1.8)، زوايا مدوّرة، شبكة 24×24. لا إيموجي في الواجهة.
// الاستخدام: icon('search') أو icon('badgeCheck', 'ic sm'). اللون من currentColor، والطبقة الثانية (duo) بلون التركواز.
const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
  mapPin: '<path d="M12 21s-7-6.1-7-11.2A7 7 0 0119 9.8C19 14.9 12 21 12 21z"/><circle cx="12" cy="10" r="2.6"/>',
  calendarCheck: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  badgeCheck: '<path d="M12 2.8l2.3 1.9 3-.3.8 2.9 2.7 1.5-1.1 2.8 1.1 2.8-2.7 1.5-.8 2.9-3-.3L12 21.2l-2.3-1.9-3 .3-.8-2.9-2.7-1.5L4.3 12 3.2 9.2l2.7-1.5.8-2.9 3 .3z"/><path d="M8.6 12.2l2.3 2.3 4.6-4.6"/>',
  userRound: '<circle cx="12" cy="8" r="4.2"/><path d="M4.5 20.5c.9-3.8 3.9-6 7.5-6s6.6 2.2 7.5 6"/>',
  users: '<circle cx="9" cy="8" r="3.6"/><path d="M2.8 20c.8-3.5 3.3-5.4 6.2-5.4s5.4 1.9 6.2 5.4"/><path d="M16 4.6a3.6 3.6 0 010 6.8M18 14.9c1.8.7 3 2.4 3.4 5.1"/>',
  circleUser: '<circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="10" r="3.2"/><path d="M6.6 18.4c1.2-2.2 3.1-3.4 5.4-3.4s4.2 1.2 5.4 3.4"/>',
  stethoscope: '<path d="M6 3v5a5 5 0 0010 0V3"/><path d="M11 13v2.5a4.5 4.5 0 009 0V14"/><circle cx="20" cy="12" r="2"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5.5A1.5 1.5 0 0110.5 4h3A1.5 1.5 0 0115 5.5V7M12 11v5M9.5 13.5h5"/>',
  scan: '<path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2"/><path d="M7.5 12h9"/>',
  image: '<rect x="3.5" y="4" width="17" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.8"/><path d="M20.5 15.5l-4.5-4.5-9 9"/>',
  compare: '<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M12 4v16M7 14.5l2-2.5 1.6 1.8M14.5 14.5l2-2.5 2 2.4"/>',
  star: '<path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
  phone: '<path d="M5 4h3.2l1.6 4-2 1.3a11 11 0 006.9 6.9l1.3-2 4 1.6V19a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
  message: '<path d="M20.5 11.6a8.5 8.5 0 01-12.6 7.5L3.5 20.5l1.4-4.2A8.5 8.5 0 1120.5 11.6z"/>',
  back: '<path d="M5 12h14M13 6l6 6-6 6"/>',          // سهم الرجوع في RTL يشير لليمين
  forward: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chevron: '<path d="M14.5 6l-6 6 6 6"/>',
  chevronDown: '<path d="M6 9.5l6 6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  share: '<circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="M8.3 13.3l7.4 4M15.7 6.8l-7.4 4"/>',
  bell: '<path d="M6 9a6 6 0 0112 0c0 6.5 2.5 8 2.5 8h-17S6 15.5 6 9z"/><path d="M10 20.5a2.2 2.2 0 004 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M20.5 13.2A8.5 8.5 0 1110.8 3.5a6.8 6.8 0 009.7 9.7z"/>',
  home: '<path d="M3.5 10.5L12 3.5l8.5 7"/><path d="M5.5 9v11h13V9"/><path d="M10 20v-5.5h4V20"/>',
  shield: '<path d="M12 3l7.5 3v5.6c0 4.6-3.2 8-7.5 9.4-4.3-1.4-7.5-4.8-7.5-9.4V6z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
  tooth: '<path d="M7.2 3.6c-2.4 0-3.9 2-3.6 4.7.3 2.6 1.4 4.1 1.9 6.6.5 2.7.8 5.9 2.4 5.9 1.5 0 1.4-3.4 2.1-5 .4-.9 1.6-.9 2 0 .7 1.6.6 5 2.1 5 1.6 0 1.9-3.2 2.4-5.9.5-2.5 1.6-4 1.9-6.6.3-2.7-1.2-4.7-3.6-4.7-1.9 0-2.9 1.1-4.8 1.1S9.1 3.6 7.2 3.6z"/>',
  sparkles: '<path d="M12 3.5l1.6 4.4 4.4 1.6-4.4 1.6L12 15.5l-1.6-4.4L6 9.5l4.4-1.6z"/><path d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  braces: '<path d="M3.5 9h17M3.5 15h17"/><rect x="5.5" y="6.5" width="3" height="5" rx="1"/><rect x="10.5" y="6.5" width="3" height="5" rx="1"/><rect x="15.5" y="12.5" width="3" height="5" rx="1"/>',
  implant: '<path d="M8 3.5h8l-1.2 5.5H9.2z"/><path d="M12 9v11.5M9.2 12.5h5.6M9.8 15.5h4.4M10.4 18.5h3.2"/>',
  baby: '<circle cx="12" cy="12" r="8.5"/><path d="M9 10.5h.01M15 10.5h.01"/><path d="M9.5 15a3.5 3.5 0 005 0"/>',
  alert: '<path d="M12 3.5l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  layout: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M3.5 9.5h17M9.5 9.5v11"/>',
  logIn: '<path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4"/><path d="M3.5 12H14M10 8l4 4-4 4"/>',
  swap: '<path d="M17 3l4 4-4 4M3 7h18M7 21l-4-4 4-4M21 17H3"/>',
  qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5"/><path d="M14 14h3v3M20.5 14v.01M14 20.5h.01M17 20.5h3.5V17"/>',
  upload: '<path d="M12 16V4.5M7 9.5l5-5 5 5M4.5 19.5h15"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 018 0V11"/>',
  gps: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
  doc: '<path d="M14 3.5H7.5a2 2 0 00-2 2v13a2 2 0 002 2h9a2 2 0 002-2V8z"/><path d="M14 3.5V8h4.5M9 13h6M9 16.5h4"/>',
  link: '<path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1.2-1.2"/>',
  heartPulse: '<path d="M20.5 9.2c0 5.3-8.5 10.3-8.5 10.3S3.5 14.5 3.5 9.2A4.7 4.7 0 0112 6.4a4.7 4.7 0 018.5 2.8z"/><path d="M3.8 12h4l1.6-2.5 2.4 5 1.6-2.5h6.8"/>',
  zap: '<path d="M13 2.5L4.5 13.5H12l-1 8 8.5-11H12z"/>',
  empty: '<path d="M14.5 3.5h-8a2 2 0 00-2 2v13a2 2 0 002 2h5"/><path d="M14.5 3.5l4 4v3"/><circle cx="16.5" cy="16.5" r="3.6"/><path d="M19.2 19.2l2.3 2.3"/>'
};
export const ICON_NAMES = Object.keys(P);
/** أيقونة SVG خطية موحّدة. label: نص للقارئ الصوتي (وإلا فهي زخرفية). */
export function icon(name, cls = 'ic', label = '') {
  const d = P[name] || P.info;
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${d}</svg>`;
}
/** نجمة ممتلئة/فارغة للتقييم */
export const starIc = on => `<svg class="st ${on ? '' : 'off'}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${'M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z'}"/></svg>`;
