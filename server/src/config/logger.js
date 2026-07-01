import { env } from './env.js';

/**
 * Minimal, dependency-light structured logger.
 * Swappable for Winston/Pino later without touching call sites.
 */
const levels = { error: 0, warn: 1, info: 2, debug: 3 };
const activeLevel = env.isProd ? levels.info : levels.debug;

const colors = {
  error: '\x1b[31m',
  warn: '\x1b[33m',
  info: '\x1b[36m',
  debug: '\x1b[90m',
  reset: '\x1b[0m',
};

function log(level, message, meta) {
  if (levels[level] > activeLevel) return;
  const time = new Date().toISOString();
  const color = colors[level] || '';
  const base = `${color}[${time}] ${level.toUpperCase()}${colors.reset} ${message}`;
  // eslint-disable-next-line no-console
  if (meta !== undefined) console.log(base, meta);
  else console.log(base);
}

export const logger = {
  error: (msg, meta) => log('error', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),
};
