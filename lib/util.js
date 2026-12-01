// Small helpers shared by the public site and the admin.

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);

// "Law & Courts" -> "law-courts". Non-Latin text gets a short stable code so URLs stay plain ASCII.
export function slugify(s) {
  s = String(s ?? '').trim();
  const out = s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);
  return out || (s ? 'x' + hash(s) : '');
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Article text without markup, for summaries and word counts.
export const plain = (md) =>
  String(md ?? '')
    .replace(/!\[[^\]]*\]\([^)]*\)|@video\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^[#>\-\s*\d.]+/gm, '')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const words = (t) => (plain(t).match(/\S+/g) || []).length;
export const readMins = (t) => Math.max(1, Math.round(words(t) / 220));
export const truncate = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);
export const excerptOf = (a, n = 200) => truncate(a.excerpt || plain(a.content), n);
export const byDate = (a, b) => String(b.createdAt).localeCompare(String(a.createdAt));

export function fmtDate(d) {
  const x = new Date(d);
  return isNaN(x) ? '' : x.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
}

// Only allow http(s) and site-relative links.
export const safeUrl = (u) => (/^(https?:\/\/|\/)/i.test(u) ? u : '');

export function embedUrl(u) {
  const s = String(u || '');
  let m = s.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  m = s.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? `https://player.vimeo.com/video/${m[1]}` : '';
}
export const isFile = (u) => /\.(mp4|webm)(\?|$)/i.test(String(u || ''));

// Turns AWS / Cognito errors into plain sentences.
export function friendly(e) {
  const n = e?.name || e?.code || '';
  const m = e?.message || '';
  if (/AccessDenied|forbidden|not authorized to perform/i.test(n + m)) return 'This account is not allowed to do that. Ask the admin to check your access.';
  if (/UserNotFound|NotAuthorized/i.test(n)) return 'Incorrect email or password.';
  if (/CodeMismatch|ExpiredCode/i.test(n)) return 'That code is not correct or has expired.';
  if (/InvalidPassword|InvalidParameter/i.test(n)) return 'Use 8+ characters with upper and lower case letters, a number and a symbol.';
  if (/LimitExceeded|TooManyRequests/i.test(n)) return 'Too many attempts. Please wait a few minutes.';
  if (/Network|Failed to fetch/i.test(n + m)) return 'Network problem. Check your connection and try again.';
  return m || 'Something went wrong. Please try again.';
}
