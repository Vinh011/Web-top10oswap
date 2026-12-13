'use client';

import { useState } from 'react';
import { api } from '../api/client.js';

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

function statusColor(entry) {
  if (entry.error || entry.status === 0) return 'text-cyber-red border-cyber-red/40 bg-cyber-red/10';
  if (entry.status >= 500) return 'text-cyber-red border-cyber-red/40 bg-cyber-red/10';
  if (entry.status >= 400) return 'text-cyber-yellow border-cyber-yellow/40 bg-cyber-yellow/10';
  if (entry.status >= 200) return 'text-cyber-green border-cyber-green/40 bg-cyber-green/10';
  return 'text-slate-400 border-slate-600';
}

function buildCurl(entry) {
  const parts = [`curl -i -X ${entry.method}`, `'${entry.url}'`];
  parts.push(`-H 'Content-Type: application/json'`);
  if (entry.requestHeaders) {
    for (const [k, v] of Object.entries(entry.requestHeaders)) {
      if (k.toLowerCase() === 'content-type') continue;
      parts.push(`-H '${k}: ${v}'`);
    }
  }
  if (entry.requestBody) parts.push(`--data-raw '${entry.requestBody.replace(/'/g, "'\\''")}'`);
  return parts.join(' \\\n  ');
}

export default function HttpConsole({ challenge, onFlagFound }) {
  const defaults = challenge.defaultRequest || {};
  const [method, setMethod] = useState(defaults.method || 'GET');
  const [path, setPath] = useState(defaults.path || '');
  const [bodyText, setBodyText] = useState(defaults.body || '');
  const [headersText, setHeadersText] = useState(defaults.headers ? JSON.stringify(defaults.headers, null, 2) : '');
  const [showHeaders, setShowHeaders] = useState(Boolean(defaults.headers));
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [headerError, setHeaderError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  function applyPayload(p) {
    setMethod(p.method || 'GET');
    setPath(p.path || '');
    setBodyText(p.body || '');
    if (p.headers) {
      setHeadersText(JSON.stringify(p.headers, null, 2));
      setShowHeaders(true);
    }
  }

  async function send() {
    let headers = {};
    if (headersText.trim()) {
      try {
        headers = JSON.parse(headersText);
      } catch {
        setHeaderError('Headers phải là JSON hợp lệ, ví dụ: {"Authorization": "Bearer ..."}');
        return;
      }
    }
    setHeaderError('');
    setLoading(true);
    const result = await api.request(method, path, { body: bodyText, headers });
    setLoading(false);

    const entry = { ...result, method, path, requestBody: bodyText, requestHeaders: headers, id: Date.now() + Math.random() };
    setHistory((prev) => [entry, ...prev].slice(0, 30));

    const flag = result.body && typeof result.body === 'object' ? result.body.flag : null;
    if (flag && onFlagFound) onFlagFound(flag);
  }

  function copyCurl(entry) {
    const text = buildCurl(entry);
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      {/* Request builder */}
      <div className="lg:col-span-2 glass rounded-xl border border-cyber-border p-4 flex flex-col gap-3">
        <h3 className="font-mono text-sm text-cyber-cyan text-glow-cyan">▶ Request</h3>

        <div className="flex gap-2">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="bg-cyber-panel2 border border-cyber-border rounded-md px-2 py-1.5 text-sm font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyber-cyan"
          >
            {METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <input
            value={path}
            onChange={(e) => setPath(e.target.value)}
            placeholder="/api/challenges/.../login"
            className="flex-1 min-w-0 bg-cyber-panel2 border border-cyber-border rounded-md px-2 py-1.5 text-sm font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyber-cyan"
          />
        </div>
        <p className="text-[11px] text-slate-500 font-mono break-all">{api.base}{path}</p>

        <div>
          <label className="text-xs text-slate-600 dark:text-slate-400 font-mono">Body (JSON)</label>
          <textarea
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
            rows={8}
            spellCheck={false}
            className="mt-1 w-full bg-cyber-panel2 border border-cyber-border rounded-md px-2 py-2 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyber-cyan scrollbar-thin resize-y"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowHeaders((s) => !s)}
          className="text-xs text-slate-600 dark:text-slate-400 hover:text-cyber-cyan font-mono text-left"
        >
          {showHeaders ? '▾' : '▸'} Custom headers (Authorization, X-Actor-Id, ...)
        </button>
        {showHeaders && (
          <textarea
            value={headersText}
            onChange={(e) => setHeadersText(e.target.value)}
            rows={4}
            placeholder='{"Authorization": "Bearer ..."}'
            spellCheck={false}
            className="w-full bg-cyber-panel2 border border-cyber-border rounded-md px-2 py-2 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyber-cyan scrollbar-thin resize-y"
          />
        )}
        {headerError && <p className="text-xs text-cyber-red">{headerError}</p>}

        <button
          type="button"
          onClick={send}
          disabled={loading || !path}
          className="mt-1 bg-cyber-cyan/10 hover:bg-cyber-cyan/20 disabled:opacity-40 border border-cyber-cyan/40 text-cyber-cyan rounded-md py-2 font-mono text-sm font-semibold transition-colors"
        >
          {loading ? 'Đang gửi...' : 'Gửi Request ▶'}
        </button>

        {challenge.examplePayloads?.length > 0 && (
          <div className="pt-2 border-t border-cyber-border">
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono mb-2">Payload mẫu:</p>
            <div className="flex flex-col gap-1.5">
              {challenge.examplePayloads.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => applyPayload(p)}
                  className="text-left text-xs font-mono px-2 py-1.5 rounded-md bg-cyber-panel2 border border-cyber-border hover:border-cyber-purple/50 hover:text-cyber-purple text-slate-700 dark:text-slate-300 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Console / log */}
      <div className="lg:col-span-3 glass rounded-xl border border-cyber-border p-4 flex flex-col gap-3 min-h-[24rem]">
        <h3 className="font-mono text-sm text-cyber-purple text-glow-purple">▤ Console / Log</h3>
        <div className="flex-1 overflow-y-auto scrollbar-thin flex flex-col gap-3 max-h-[36rem]">
          {history.length === 0 && (
            <p className="text-sm text-slate-500 font-mono">Chưa có request nào — bấm "Gửi Request" để bắt đầu.</p>
          )}
          {history.map((entry) => (
            <div key={entry.id} className="rounded-lg border border-cyber-border bg-cyber-panel2/60 p-3 font-mono text-xs">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 dark:bg-slate-700/40 dark:text-slate-300">{entry.method}</span>
                  <span className="text-slate-600 dark:text-slate-400 break-all">{entry.path}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-1.5 py-0.5 rounded border ${statusColor(entry)}`}>
                    {entry.error ? 'ERR' : entry.status}
                  </span>
                  <span className="text-slate-500">{entry.durationMs}ms</span>
                  <button
                    type="button"
                    onClick={() => copyCurl(entry)}
                    className="text-slate-500 hover:text-cyber-cyan"
                    title="Copy as curl"
                  >
                    {copiedId === entry.id ? '✓ copied' : 'curl ⧉'}
                  </button>
                </div>
              </div>

              {entry.body && typeof entry.body === 'object' && entry.body.flag && (
                <div className="mt-2 rounded-md border border-cyber-green/40 bg-cyber-green/10 text-cyber-green px-2 py-1.5">
                  🚩 Flag tìm thấy: <span className="font-bold">{entry.body.flag}</span>
                </div>
              )}

              <pre className="mt-2 whitespace-pre-wrap break-all text-slate-800 dark:text-slate-300 max-h-64 overflow-y-auto scrollbar-thin">
{typeof entry.body === 'string' ? entry.body : JSON.stringify(entry.body, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
