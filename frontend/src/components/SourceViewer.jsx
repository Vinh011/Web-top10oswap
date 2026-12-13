'use client';

import { useState } from 'react';
import { api } from '../api/client.js';

export default function SourceViewer({ sourceId }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState(null);
  const [error, setError] = useState('');

  async function toggle() {
    if (!open && !source) {
      setLoading(true);
      const res = await api.getSource(sourceId);
      setLoading(false);
      if (res.ok && res.body?.content) {
        setSource(res.body);
      } else {
        setError('Không tải được source code.');
      }
    }
    setOpen((o) => !o);
  }

  return (
    <div className="glass rounded-xl border border-cyber-border p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-mono text-sm text-slate-700 dark:text-slate-300">🧾 Source code</h3>
        <button
          type="button"
          onClick={toggle}
          className="text-sm font-mono px-3 py-1.5 rounded-md border border-cyber-border text-slate-700 dark:text-slate-300 hover:border-cyber-cyan/50 hover:text-cyber-cyan transition-colors"
        >
          {open ? 'Ẩn source' : loading ? 'Đang tải...' : 'Xem source code'}
        </button>
      </div>
      {open && (
        <div className="mt-3">
          {error && <p className="text-sm text-cyber-red">{error}</p>}
          {source && (
            <>
              <p className="text-xs text-slate-500 font-mono mb-2">backend/src/routes/{source.filename}</p>
              <pre className="text-xs leading-relaxed bg-cyber-panel2/80 border border-cyber-border rounded-md p-3 overflow-x-auto scrollbar-thin max-h-[32rem] text-slate-800 dark:text-slate-300">
                <code>{source.content}</code>
              </pre>
            </>
          )}
        </div>
      )}
    </div>
  );
}
