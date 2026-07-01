/**
 * Pure, dependency-free logic for the Developer Toolbox.
 * Everything here runs entirely offline in the browser.
 */

// ---- JSON ----
export function formatJson(input, indent = 2) {
  const parsed = JSON.parse(input);
  return JSON.stringify(parsed, null, indent);
}
export function minifyJson(input) {
  return JSON.stringify(JSON.parse(input));
}

// ---- Base64 ----
export function encodeBase64(str) {
  return btoa(unescape(encodeURIComponent(str)));
}
export function decodeBase64(str) {
  return decodeURIComponent(escape(atob(str)));
}

// ---- JWT decode (no verification — client-side inspection only) ----
export function decodeJwt(token) {
  const parts = token.trim().split('.');
  if (parts.length !== 3) throw new Error('A JWT has three dot-separated parts');
  const decodePart = (p) => JSON.parse(decodeBase64(p.replace(/-/g, '+').replace(/_/g, '/')));
  const header = decodePart(parts[0]);
  const payload = decodePart(parts[1]);
  const meta = {};
  if (payload.exp) {
    const expMs = payload.exp * 1000;
    meta.expiresAt = new Date(expMs).toISOString();
    meta.expired = Date.now() > expMs;
  }
  if (payload.iat) meta.issuedAt = new Date(payload.iat * 1000).toISOString();
  return { header, payload, meta };
}

// ---- UUID v4 ----
export function uuidV4() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)
  );
}

// ---- Password generator ----
export function generatePassword({ length = 16, upper = true, lower = true, digits = true, symbols = true } = {}) {
  const sets = [];
  if (upper) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  if (lower) sets.push('abcdefghijklmnopqrstuvwxyz');
  if (digits) sets.push('0123456789');
  if (symbols) sets.push('!@#$%^&*()-_=+[]{};:,.<>?');
  if (sets.length === 0) throw new Error('Select at least one character set');

  const all = sets.join('');
  const bytes = crypto.getRandomValues(new Uint32Array(length));
  let out = '';
  for (let i = 0; i < length; i++) out += all[bytes[i] % all.length];
  // Guarantee at least one char from each selected set.
  sets.forEach((set, i) => {
    if (!new RegExp(`[${set.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}]`).test(out)) {
      const pos = crypto.getRandomValues(new Uint32Array(1))[0] % length;
      out = out.slice(0, pos) + set[bytes[i] % set.length] + out.slice(pos + 1);
    }
  });
  return out;
}
export function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 14) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;
  return ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'][score] || 'Very weak';
}

// ---- Hash (Web Crypto) ----
export async function hashText(text, algo = 'SHA-256') {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest(algo, data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ---- Timestamp ----
export function fromUnix(ts) {
  const n = Number(ts);
  const ms = String(ts).length > 10 ? n : n * 1000;
  const d = new Date(ms);
  if (isNaN(d.getTime())) throw new Error('Invalid timestamp');
  return { iso: d.toISOString(), utc: d.toUTCString(), local: d.toString() };
}
export function toUnix(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) throw new Error('Invalid date');
  return { seconds: Math.floor(d.getTime() / 1000), millis: d.getTime() };
}

// ---- Regex tester ----
export function runRegex(pattern, flags, text) {
  const re = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
  const matches = [...text.matchAll(re)].map((m) => ({
    match: m[0],
    index: m.index,
    groups: m.slice(1),
  }));
  return matches;
}

// ---- Cron describer (5-field: min hour dom mon dow) ----
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function describeCron(expr) {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) throw new Error('Expected 5 fields: minute hour day-of-month month day-of-week');
  const [min, hour, dom, mon, dow] = parts;

  const field = (v, unit) => {
    if (v === '*') return `every ${unit}`;
    if (v.startsWith('*/')) return `every ${v.slice(2)} ${unit}s`;
    if (v.includes(',')) return `${unit}s ${v}`;
    if (v.includes('-')) return `${unit}s ${v}`;
    return `${unit} ${v}`;
  };

  const time =
    min !== '*' && hour !== '*'
      ? `at ${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`
      : `${field(min, 'minute')}, ${field(hour, 'hour')}`;

  let when = 'every day';
  if (dow !== '*') when = `on ${dow.split(',').map((d) => DOW[d] || d).join(', ')}`;
  else if (dom !== '*') when = `on day ${dom} of the month`;

  const month = mon !== '*' ? ` in ${mon.split(',').map((m) => MON[m] || m).join(', ')}` : '';

  return `Runs ${time}, ${when}${month}.`;
}

// ---- Minimal, safe Markdown -> HTML ----
export function markdownToHtml(md) {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let html = esc(md);

  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, (_, c) => `<pre class="md-pre"><code>${c.trim()}</code></pre>`);
  // Headings
  html = html.replace(/^###### (.*)$/gm, '<h6>$1</h6>')
    .replace(/^##### (.*)$/gm, '<h5>$1</h5>')
    .replace(/^#### (.*)$/gm, '<h4>$1</h4>')
    .replace(/^### (.*)$/gm, '<h3>$1</h3>')
    .replace(/^## (.*)$/gm, '<h2>$1</h2>')
    .replace(/^# (.*)$/gm, '<h1>$1</h1>');
  // Blockquote
  html = html.replace(/^&gt; (.*)$/gm, '<blockquote>$1</blockquote>');
  // Bold / italic / inline code
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="md-code">$1</code>');
  // Links
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
  // Unordered lists
  html = html.replace(/^\s*[-*] (.*)$/gm, '<li>$1</li>').replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>');
  // Paragraph breaks
  html = html.replace(/\n{2,}/g, '</p><p>');
  return `<p>${html}</p>`;
}
