import { useState } from 'react';

/** Copies `text` to the clipboard and briefly shows a confirmation. */
export default function CopyButton({ text, className = '' }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* clipboard blocked — no-op */
    }
  };
  return (
    <button type="button" onClick={copy} className={`btn-ghost !py-1 !px-2 text-xs ${className}`}>
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  );
}
