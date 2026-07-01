import { useState } from 'react';
import { motion } from 'framer-motion';
import * as Tools from '../components/toolbox/tools.jsx';

const TOOLS = [
  { id: 'json', name: 'JSON Formatter', icon: '{ }', desc: 'Beautify & minify JSON', Comp: Tools.JsonFormatter },
  { id: 'jwt', name: 'JWT Decoder', icon: '🔑', desc: 'Inspect token header & payload', Comp: Tools.JwtDecoder },
  { id: 'uuid', name: 'UUID Generator', icon: '#', desc: 'Generate v4 UUIDs', Comp: Tools.UuidGenerator },
  { id: 'password', name: 'Password Generator', icon: '🔒', desc: 'Strong random passwords', Comp: Tools.PasswordGenerator },
  { id: 'regex', name: 'Regex Tester', icon: '.*', desc: 'Test patterns live', Comp: Tools.RegexTester },
  { id: 'cron', name: 'Cron Describer', icon: '⏱', desc: 'Explain cron expressions', Comp: Tools.CronGenerator },
  { id: 'timestamp', name: 'Timestamp Converter', icon: '🕐', desc: 'Unix ↔ date', Comp: Tools.TimestampConverter },
  { id: 'color', name: 'Color Picker', icon: '🎨', desc: 'HEX / RGB / HSL', Comp: Tools.ColorPicker },
  { id: 'markdown', name: 'Markdown Preview', icon: '📝', desc: 'Live markdown render', Comp: Tools.MarkdownPreview },
  { id: 'base64', name: 'Base64', icon: '64', desc: 'Encode & decode', Comp: Tools.Base64Tool },
  { id: 'hash', name: 'Hash Generator', icon: '#️⃣', desc: 'SHA-1 / 256 / 512', Comp: Tools.HashGenerator },
];

export default function Toolbox() {
  const [activeId, setActiveId] = useState(null);
  const active = TOOLS.find((t) => t.id === activeId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Developer Toolbox</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {active ? active.desc : '11 everyday developer utilities — all run offline in your browser.'}
        </p>
      </div>

      {!active ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t, i) => (
            <motion.button
              key={t.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => setActiveId(t.id)}
              className="card flex items-center gap-4 text-left transition hover:border-brand-300 hover:shadow-md"
            >
              <span className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-xl bg-brand-50 text-lg font-bold text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                {t.icon}
              </span>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{t.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.desc}</p>
              </div>
            </motion.button>
          ))}
        </div>
      ) : (
        <div>
          <button className="mb-4 inline-flex text-sm text-slate-400 hover:text-brand-600" onClick={() => setActiveId(null)}>
            ← All tools
          </button>
          <div className="card">
            <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-base font-bold text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                {active.icon}
              </span>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{active.name}</h2>
            </div>
            <active.Comp />
          </div>
        </div>
      )}
    </div>
  );
}
