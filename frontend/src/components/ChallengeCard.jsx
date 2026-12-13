'use client';

import Link from 'next/link';
import DifficultyBadge from './DifficultyBadge.jsx';

const ICONS = {
  A01: '🔓',
  A02: '🔑',
  A03: '💉',
  A04: '🧩',
  A05: '⚙️',
  A06: '📦',
  A07: '🪪',
  A08: '🧬',
  A09: '📉',
  A10: '🌐',
};

export default function ChallengeCard({ challenge, completed }) {
  return (
    <Link
      href={`/challenge/${challenge.id}`}
      className="group glass relative rounded-xl p-4 border border-cyber-border hover:border-cyber-cyan/50 hover:shadow-neon transition-all flex flex-col gap-3"
    >
      {completed && (
        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-cyber-green text-white dark:text-cyber-bg text-xs font-bold flex items-center justify-center shadow-neon">
          ✓
        </span>
      )}
      <div className="flex items-start justify-between gap-2">
        <span className="text-3xl leading-none">{ICONS[challenge.owasp] || '🛡️'}</span>
        <span className="font-mono text-[11px] px-2 py-0.5 rounded border border-cyber-purple/40 text-cyber-purple bg-cyber-purple/10">
          {challenge.owasp}
        </span>
      </div>
      <div>
        <h3 className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-cyber-cyan transition-colors leading-snug">
          {challenge.title}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{challenge.shortDesc}</p>
      </div>
      <div className="mt-auto flex items-center justify-between">
        <DifficultyBadge difficulty={challenge.difficulty} />
        <span className="text-xs text-slate-500 font-mono">{challenge.owaspTitle}</span>
      </div>
    </Link>
  );
}
