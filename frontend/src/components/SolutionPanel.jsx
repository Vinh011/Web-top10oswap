'use client';

import { useState } from 'react';

export default function SolutionPanel({ solution }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="glass rounded-xl border border-cyber-border p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-mono text-sm text-cyber-red">🔓 Lời giải</h3>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="text-sm font-mono px-3 py-1.5 rounded-md border border-cyber-red/40 text-cyber-red hover:bg-cyber-red/10 transition-colors"
        >
          {open ? 'Ẩn lời giải' : 'Xem lời giải'}
        </button>
      </div>
      {open && <p className="mt-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">{solution}</p>}
    </div>
  );
}
