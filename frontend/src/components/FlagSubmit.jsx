'use client';

import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useProgress } from '../context/ProgressContext.jsx';

export default function FlagSubmit({ challengeId, prefill }) {
  const { completed, markCompleted } = useProgress();
  const [flag, setFlag] = useState('');
  const [status, setStatus] = useState(null); // 'correct' | 'wrong' | null
  const [checking, setChecking] = useState(false);
  const isDone = Boolean(completed[challengeId]);

  useEffect(() => {
    if (prefill) setFlag(prefill);
  }, [prefill]);

  async function submit(e) {
    e.preventDefault();
    if (!flag.trim()) return;
    setChecking(true);
    const res = await api.verifyFlag(challengeId, flag.trim());
    setChecking(false);
    if (res.ok && res.body?.correct) {
      setStatus('correct');
      markCompleted(challengeId);
    } else {
      setStatus('wrong');
    }
  }

  return (
    <div className="glass rounded-xl border border-cyber-border p-4">
      <h3 className="font-mono text-sm text-cyber-green mb-2">🚩 Nộp Flag</h3>
      {isDone && (
        <p className="mb-2 text-sm text-cyber-green font-mono">✓ Bạn đã hoàn thành bài này.</p>
      )}
      <form onSubmit={submit} className="flex gap-2">
        <input
          value={flag}
          onChange={(e) => {
            setFlag(e.target.value);
            setStatus(null);
          }}
          placeholder="FLAG{...}"
          className="flex-1 min-w-0 bg-cyber-panel2 border border-cyber-border rounded-md px-3 py-2 text-sm font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyber-green"
        />
        <button
          type="submit"
          disabled={checking}
          className="bg-cyber-green/10 hover:bg-cyber-green/20 disabled:opacity-40 border border-cyber-green/40 text-cyber-green rounded-md px-4 py-2 font-mono text-sm font-semibold transition-colors"
        >
          {checking ? '...' : 'Nộp'}
        </button>
      </form>
      {status === 'correct' && <p className="mt-2 text-sm text-cyber-green font-mono">✓ Chính xác! Đã đánh dấu hoàn thành.</p>}
      {status === 'wrong' && <p className="mt-2 text-sm text-cyber-red font-mono">✗ Sai flag, thử lại nhé.</p>}
    </div>
  );
}
