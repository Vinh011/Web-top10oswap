'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getChallengeById } from '@/data/challenges.js';
import { useProgress } from '@/context/ProgressContext.jsx';
import DifficultyBadge from '@/components/DifficultyBadge.jsx';
import HttpConsole from '@/components/HttpConsole.jsx';
import HintPanel from '@/components/HintPanel.jsx';
import SolutionPanel from '@/components/SolutionPanel.jsx';
import SourceViewer from '@/components/SourceViewer.jsx';
import FlagSubmit from '@/components/FlagSubmit.jsx';

const A01_SHOP_LINKS: Record<string, { href: string; label: string }> = {
  'a01-idor': { href: '/shop/orders', label: 'Mở trang Đơn hàng trên NovaTech Store (/shop/orders)' },
  'a01-broken-access': { href: '/shop/admin', label: 'Mở trang Quản trị trên NovaTech Store (/shop/admin)' },
  'a01-mass-assignment': { href: '/shop/account', label: 'Mở trang Hồ sơ tài khoản trên NovaTech Store (/shop/account)' },
  'a01-header-spoof-admin': { href: '/shop', label: 'Mở NovaTech Store (/shop & /api/shop/internal/metrics)' },
};

export default function ChallengeDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const challenge = getChallengeById(id);
  const { completed } = useProgress();
  const [foundFlag, setFoundFlag] = useState('');

  useEffect(() => {
    setFoundFlag('');
  }, [id]);

  if (!challenge) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600 dark:text-slate-400">Không tìm thấy bài này.</p>
        <Link href="/" className="text-cyber-cyan hover:underline">
          ← Về Dashboard
        </Link>
      </div>
    );
  }

  const isDone = Boolean(completed[challenge.id]);
  const shopLink = A01_SHOP_LINKS[challenge.id];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <Link href="/" className="text-sm text-slate-500 hover:text-cyber-cyan font-mono">
        ← Dashboard
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className="font-mono text-sm px-2 py-0.5 rounded border border-cyber-purple/40 text-cyber-purple bg-cyber-purple/10">
          {challenge.owasp} · {challenge.owaspTitle}
        </span>
        <DifficultyBadge difficulty={challenge.difficulty} />
        {isDone && (
          <span className="font-mono text-sm px-2 py-0.5 rounded border border-cyber-green/40 text-cyber-green bg-cyber-green/10">
            ✓ Đã hoàn thành
          </span>
        )}
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-3">{challenge.title}</h1>
      <p className="mt-2 text-slate-700 dark:text-slate-300 max-w-3xl leading-relaxed">{challenge.scenario}</p>

      {shopLink && (
        <div className="mt-4">
          <Link
            href={shopLink.href}
            className="inline-flex items-center gap-2 rounded-lg border border-cyber-cyan/50 bg-cyber-cyan/10 px-4 py-2 font-mono text-xs font-semibold text-cyber-cyan transition hover:bg-cyber-cyan/20"
          >
            🛒 Thực hành trên giao diện Web bán hàng thật: {shopLink.label} →
          </Link>
        </div>
      )}

      {(challenge.credentials?.length ?? 0) > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {challenge.credentials?.map((c: { username: string; password: string }, i: number) => (
            <span key={i} className="font-mono text-xs px-2 py-1 rounded bg-cyber-panel2 border border-cyber-border text-slate-600 dark:text-slate-400">
              {c.username} / {c.password}
            </span>
          ))}
        </div>
      )}

      {(challenge.steps?.length ?? 0) > 0 && (
        <ol className="mt-4 list-decimal list-inside text-sm text-slate-600 dark:text-slate-400 flex flex-col gap-1 max-w-3xl">
          {challenge.steps?.map((s: string, i: number) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      )}

      <div className="mt-8">
        <HttpConsole key={challenge.id} challenge={challenge} onFlagFound={setFoundFlag} />
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-4">
          <FlagSubmit key={`flag-${challenge.id}`} challengeId={challenge.id} prefill={foundFlag} />
          <HintPanel key={`hint-${challenge.id}`} hints={challenge.hints} />
        </div>
        <div className="flex flex-col gap-4">
          <SolutionPanel key={`sol-${challenge.id}`} solution={challenge.solution} />
          <SourceViewer key={`src-${challenge.id}`} sourceId={challenge.sourceId} />
        </div>
      </div>
    </div>
  );
}
