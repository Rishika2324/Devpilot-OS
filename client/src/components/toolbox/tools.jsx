import { useState, useEffect, useMemo } from 'react';
import CopyButton from './CopyButton.jsx';
import * as T from '../../utils/toolbox.js';

/* Shared bits ------------------------------------------------------------- */
const Field = ({ label, children }) => (
  <div>
    {label && <label className="label">{label}</label>}
    {children}
  </div>
);
const ErrorText = ({ children }) =>
  children ? <p className="mt-1 text-xs text-rose-500">{children}</p> : null;
const OutputBox = ({ value, mono = true }) => (
  <div className="relative">
    <pre
      className={`max-h-80 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-950/50 ${
        mono ? 'font-mono' : ''
      } whitespace-pre-wrap break-words`}
    >
      {value}
    </pre>
    {value && <div className="absolute right-2 top-2"><CopyButton text={value} /></div>}
  </div>
);

/* 1. JSON Formatter ------------------------------------------------------- */
export function JsonFormatter() {
  const [input, setInput] = useState('{"name":"DevPilot","modules":22,"offline":true}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const run = (fn) => {
    try {
      setOutput(fn(input));
      setError('');
    } catch (e) {
      setError(e.message);
      setOutput('');
    }
  };
  return (
    <div className="space-y-3">
      <Field label="JSON input">
        <textarea className="input min-h-[140px] font-mono text-sm" value={input} onChange={(e) => setInput(e.target.value)} />
      </Field>
      <div className="flex gap-2">
        <button className="btn-primary" onClick={() => run((v) => T.formatJson(v))}>Beautify</button>
        <button className="btn-ghost border border-slate-200 dark:border-slate-700" onClick={() => run(T.minifyJson)}>Minify</button>
      </div>
      <ErrorText>{error}</ErrorText>
      {output && <OutputBox value={output} />}
    </div>
  );
}

/* 2. JWT Decoder ---------------------------------------------------------- */
export function JwtDecoder() {
  const [token, setToken] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const decode = () => {
    try {
      setResult(T.decodeJwt(token));
      setError('');
    } catch (e) {
      setError(e.message);
      setResult(null);
    }
  };
  return (
    <div className="space-y-3">
      <Field label="JWT (paste token)">
        <textarea className="input min-h-[90px] font-mono text-xs" placeholder="eyJhbGciOi..." value={token} onChange={(e) => setToken(e.target.value)} />
      </Field>
      <button className="btn-primary" onClick={decode}>Decode</button>
      <ErrorText>{error}</ErrorText>
      {result && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Header"><OutputBox value={JSON.stringify(result.header, null, 2)} /></Field>
          <Field label="Payload"><OutputBox value={JSON.stringify(result.payload, null, 2)} /></Field>
          {result.meta.expiresAt && (
            <div className={`sm:col-span-2 rounded-lg px-3 py-2 text-sm ${result.meta.expired ? 'bg-rose-50 text-rose-600 dark:bg-rose-900/30' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30'}`}>
              {result.meta.expired ? '⚠️ Token expired' : '✓ Token valid'} · expires {result.meta.expiresAt}
            </div>
          )}
        </div>
      )}
      <p className="text-xs text-slate-400">Decodes client-side only — the signature is not verified.</p>
    </div>
  );
}

/* 3. UUID Generator ------------------------------------------------------- */
export function UuidGenerator() {
  const [count, setCount] = useState(5);
  const [uuids, setUuids] = useState([]);
  const gen = () => setUuids(Array.from({ length: count }, () => T.uuidV4()));
  useEffect(() => { gen(); /* eslint-disable-next-line */ }, []);
  return (
    <div className="space-y-3">
      <div className="flex items-end gap-2">
        <Field label="How many">
          <input type="number" min={1} max={100} className="input w-28" value={count} onChange={(e) => setCount(Math.min(100, Math.max(1, +e.target.value)))} />
        </Field>
        <button className="btn-primary" onClick={gen}>Generate</button>
      </div>
      <OutputBox value={uuids.join('\n')} />
    </div>
  );
}

/* 4. Password Generator --------------------------------------------------- */
export function PasswordGenerator() {
  const [opts, setOpts] = useState({ length: 16, upper: true, lower: true, digits: true, symbols: true });
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  const gen = () => {
    try {
      setPw(T.generatePassword(opts));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => { gen(); /* eslint-disable-next-line */ }, []);
  const toggle = (k) => setOpts((o) => ({ ...o, [k]: !o[k] }));
  return (
    <div className="space-y-3">
      <Field label={`Length: ${opts.length}`}>
        <input type="range" min={6} max={48} value={opts.length} onChange={(e) => setOpts((o) => ({ ...o, length: +e.target.value }))} className="w-full" />
      </Field>
      <div className="flex flex-wrap gap-3 text-sm">
        {['upper', 'lower', 'digits', 'symbols'].map((k) => (
          <label key={k} className="flex items-center gap-2 capitalize">
            <input type="checkbox" checked={opts[k]} onChange={() => toggle(k)} /> {k}
          </label>
        ))}
      </div>
      <button className="btn-primary" onClick={gen}>Generate</button>
      <ErrorText>{error}</ErrorText>
      {pw && (
        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950/50">
          <code className="break-all font-mono text-sm">{pw}</code>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">{T.passwordStrength(pw)}</span>
            <CopyButton text={pw} />
          </div>
        </div>
      )}
    </div>
  );
}

/* 5. Regex Tester --------------------------------------------------------- */
export function RegexTester() {
  const [pattern, setPattern] = useState('\\b\\w+@\\w+\\.\\w+\\b');
  const [flags, setFlags] = useState('gi');
  const [text, setText] = useState('Contact a@b.com or admin@site.org today.');
  const { matches, error } = useMemo(() => {
    try {
      return { matches: T.runRegex(pattern, flags, text), error: '' };
    } catch (e) {
      return { matches: [], error: e.message };
    }
  }, [pattern, flags, text]);
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Field label="Pattern"><input className="input font-mono" value={pattern} onChange={(e) => setPattern(e.target.value)} /></Field>
        <Field label="Flags"><input className="input w-20 font-mono" value={flags} onChange={(e) => setFlags(e.target.value)} /></Field>
      </div>
      <Field label="Test string">
        <textarea className="input min-h-[100px]" value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <ErrorText>{error}</ErrorText>
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{matches.length} match(es)</p>
      {matches.length > 0 && <OutputBox value={matches.map((m) => `"${m.match}" @ ${m.index}${m.groups.length ? ` groups: [${m.groups.join(', ')}]` : ''}`).join('\n')} />}
    </div>
  );
}

/* 6. Cron Describer ------------------------------------------------------- */
export function CronGenerator() {
  const [expr, setExpr] = useState('0 9 * * 1-5');
  const presets = [['Every minute', '* * * * *'], ['Hourly', '0 * * * *'], ['Daily 9am', '0 9 * * *'], ['Weekdays 9am', '0 9 * * 1-5'], ['Every 15 min', '*/15 * * * *']];
  const { desc, error } = useMemo(() => {
    try {
      return { desc: T.describeCron(expr), error: '' };
    } catch (e) {
      return { desc: '', error: e.message };
    }
  }, [expr]);
  return (
    <div className="space-y-3">
      <Field label="Cron expression (min hour day-of-month month day-of-week)">
        <input className="input font-mono" value={expr} onChange={(e) => setExpr(e.target.value)} />
      </Field>
      <div className="flex flex-wrap gap-2">
        {presets.map(([label, v]) => (
          <button key={v} className="btn-ghost border border-slate-200 !py-1 text-xs dark:border-slate-700" onClick={() => setExpr(v)}>{label}</button>
        ))}
      </div>
      <ErrorText>{error}</ErrorText>
      {desc && <div className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">{desc}</div>}
    </div>
  );
}

/* 7. Timestamp Converter -------------------------------------------------- */
export function TimestampConverter() {
  const [unix, setUnix] = useState(String(Math.floor(Date.now() / 1000)));
  const [dateStr, setDateStr] = useState(new Date().toISOString().slice(0, 16));
  const fromU = useMemo(() => { try { return { r: T.fromUnix(unix), e: '' }; } catch (e) { return { r: null, e: e.message }; } }, [unix]);
  const toU = useMemo(() => { try { return { r: T.toUnix(dateStr), e: '' }; } catch (e) { return { r: null, e: e.message }; } }, [dateStr]);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        <Field label="Unix timestamp → date">
          <input className="input font-mono" value={unix} onChange={(e) => setUnix(e.target.value)} />
        </Field>
        <button className="btn-ghost border border-slate-200 !py-1 text-xs dark:border-slate-700" onClick={() => setUnix(String(Math.floor(Date.now() / 1000)))}>Now</button>
        <ErrorText>{fromU.e}</ErrorText>
        {fromU.r && <OutputBox value={`ISO:   ${fromU.r.iso}\nUTC:   ${fromU.r.utc}\nLocal: ${fromU.r.local}`} />}
      </div>
      <div className="space-y-2">
        <Field label="Date → Unix timestamp">
          <input type="datetime-local" className="input" value={dateStr} onChange={(e) => setDateStr(e.target.value)} />
        </Field>
        <ErrorText>{toU.e}</ErrorText>
        {toU.r && <OutputBox value={`Seconds: ${toU.r.seconds}\nMillis:  ${toU.r.millis}`} />}
      </div>
    </div>
  );
}

/* 8. Color Picker --------------------------------------------------------- */
export function ColorPicker() {
  const [color, setColor] = useState('#2563eb');
  const rgb = useMemo(() => {
    const n = parseInt(color.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }, [color]);
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-16 w-16 cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700" />
        <div className="h-16 flex-1 rounded-lg" style={{ backgroundColor: color }} />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {[['HEX', color.toUpperCase()], ['RGB', `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`], ['HSL', rgbToHsl(rgb)]].map(([label, val]) => (
          <div key={label} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
            <span className="font-mono">{val}</span>
            <CopyButton text={val} />
          </div>
        ))}
      </div>
    </div>
  );
}
function rgbToHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4;
    }
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

/* 9. Markdown Preview ----------------------------------------------------- */
export function MarkdownPreview() {
  const [md, setMd] = useState('# Hello DevPilot\n\nThis is **bold**, *italic* and `code`.\n\n- item one\n- item two\n\n> A blockquote\n\n[Link](https://example.com)');
  const html = useMemo(() => T.markdownToHtml(md), [md]);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Markdown">
        <textarea className="input min-h-[260px] font-mono text-sm" value={md} onChange={(e) => setMd(e.target.value)} />
      </Field>
      <Field label="Preview">
        <div className="markdown min-h-[260px] overflow-auto rounded-lg border border-slate-200 p-4 dark:border-slate-700" dangerouslySetInnerHTML={{ __html: html }} />
      </Field>
    </div>
  );
}

/* 10. Base64 -------------------------------------------------------------- */
export function Base64Tool() {
  const [text, setText] = useState('DevPilot OS');
  const [mode, setMode] = useState('encode');
  const { out, error } = useMemo(() => {
    try {
      return { out: mode === 'encode' ? T.encodeBase64(text) : T.decodeBase64(text), error: '' };
    } catch (e) {
      return { out: '', error: 'Invalid Base64 input' };
    }
  }, [text, mode]);
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button className={mode === 'encode' ? 'btn-primary' : 'btn-ghost border border-slate-200 dark:border-slate-700'} onClick={() => setMode('encode')}>Encode</button>
        <button className={mode === 'decode' ? 'btn-primary' : 'btn-ghost border border-slate-200 dark:border-slate-700'} onClick={() => setMode('decode')}>Decode</button>
      </div>
      <Field label={mode === 'encode' ? 'Plain text' : 'Base64'}>
        <textarea className="input min-h-[110px] font-mono text-sm" value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <ErrorText>{error}</ErrorText>
      {out && <OutputBox value={out} />}
    </div>
  );
}

/* 11. Hash Generator ------------------------------------------------------ */
export function HashGenerator() {
  const [text, setText] = useState('DevPilot OS');
  const [hashes, setHashes] = useState({});
  useEffect(() => {
    let active = true;
    (async () => {
      const algos = ['SHA-1', 'SHA-256', 'SHA-512'];
      const results = {};
      for (const a of algos) results[a] = await T.hashText(text, a);
      if (active) setHashes(results);
    })();
    return () => { active = false; };
  }, [text]);
  return (
    <div className="space-y-3">
      <Field label="Text to hash">
        <textarea className="input min-h-[90px]" value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <div className="space-y-2">
        {Object.entries(hashes).map(([algo, val]) => (
          <div key={algo}>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{algo}</span>
              <CopyButton text={val} />
            </div>
            <code className="block break-all rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950/50">{val}</code>
          </div>
        ))}
      </div>
    </div>
  );
}
