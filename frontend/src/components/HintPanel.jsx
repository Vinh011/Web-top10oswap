'use client';

import { useState } from 'react';

export default function HintPanel({ hints }) {
  const [revealed, setRevealed] = useState(0);

  if (!hints?.length) return null;

  return (
    <div className="glass rounded-xl border border-cyber-border p-4">
      <h3 className="font-mono text-sm text-cyber-yellow mb-2">💡 Gợi ý</h3>
      <div className="flex flex-col gap-2">
        {hints.slice(0, revealed).map((h, i) => (
          <div key={i} className="text-sm text-slate-700 dark:text-slate-300 bg-cyber-panel2/60 border border-cyber-border rounded-md px-3 py-2">
            <span className="text-cyber-yellow font-mono mr-1">#{i + 1}</span>
            {h}
          </div>
        ))}
      </div>
      {revealed < hints.length ? (
        <button
          type="button"
          onClick={() => setRevealed((r) => r + 1)}
          className="mt-3 text-sm font-mono px-3 py-1.5 rounded-md border border-cyber-yellow/40 text-cyber-yellow hover:bg-cyber-yellow/10 transition-colors"
        >
          Xem gợi ý {revealed + 1}/{hints.length}
        </button>
      ) : (
        <p className="mt-3 text-xs text-slate-500 font-mono">Đã hiện hết {hints.length} gợi ý.</p>
      )}
    </div>
  );
}
