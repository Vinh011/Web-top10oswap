import { useMemo, useState } from 'react';
import { CHALLENGES } from '../data/challenges.js';
import { OWASP_CATEGORIES } from '../data/owaspCategories.js';
import { useProgress } from '../context/ProgressContext.jsx';
import ChallengeCard from '../components/ChallengeCard.jsx';

const DIFF_FILTERS = [
  { key: 'All', label: 'Tất cả' },
  { key: 'Easy', label: 'Dễ' },
  { key: 'Medium', label: 'Trung bình' },
  { key: 'Hard', label: 'Khó' },
];

const DIFF_BTN = {
  All: 'border-cyber-cyan/40 text-cyber-cyan',
  Easy: 'border-cyber-green/40 text-cyber-green',
  Medium: 'border-cyber-yellow/40 text-cyber-yellow',
  Hard: 'border-cyber-red/40 text-cyber-red',
};

export default function Dashboard() {
  const { completed } = useProgress();
  const [difficulty, setDifficulty] = useState('All');

  const visible = useMemo(
    () => (difficulty === 'All' ? CHALLENGES : CHALLENGES.filter((c) => c.difficulty === difficulty)),
    [difficulty]
  );

  const counts = useMemo(() => {
    const base = { All: CHALLENGES.length, Easy: 0, Medium: 0, Hard: 0 };
    for (const c of CHALLENGES) base[c.difficulty] = (base[c.difficulty] || 0) + 1;
    return base;
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold font-mono text-slate-100">
          <span className="text-cyber-cyan text-glow-cyan">Vuln</span>Lab Dashboard
        </h1>
        <p className="mt-2 text-slate-400 max-w-2xl">
          Luyện tập khai thác OWASP Top 10 (2021) trên một ứng dụng cố ý có lỗ hổng, chạy hoàn toàn local. Mỗi nhóm có
          đủ ba mức độ Dễ · Trung bình · Khó. Chọn một thẻ để bắt đầu — mỗi bài có kịch bản, console tương tác, gợi ý
          tiến triển, lời giải, và source code thật của lỗ hổng.
        </p>
        <p className="mt-3 text-sm text-slate-500 font-mono">
          Tiến độ: {Object.keys(completed).length}/{CHALLENGES.length} bài đã hoàn thành
        </p>
      </div>

      {/* Difficulty filter */}
      <div className="flex flex-wrap items-center gap-2 mb-10">
        <span className="text-xs text-slate-500 font-mono mr-1">Lọc theo mức độ:</span>
        {DIFF_FILTERS.map((f) => {
          const active = difficulty === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setDifficulty(f.key)}
              className={`font-mono text-xs px-3 py-1.5 rounded border transition-all ${
                active ? `${DIFF_BTN[f.key]} bg-white/5 shadow-neon` : 'border-cyber-border text-slate-400 hover:text-slate-200'
              }`}
            >
              {f.label} <span className="opacity-60">({counts[f.key] ?? 0})</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-10">
        {OWASP_CATEGORIES.map((cat) => {
          const items = visible.filter((c) => c.owasp === cat.code);
          if (items.length === 0) return null;
          return (
            <section key={cat.code}>
              <div className="flex items-baseline gap-3 mb-4">
                <h2 className="font-mono text-lg text-slate-100">
                  <span className="text-cyber-purple">{cat.code}</span> · {cat.title}
                </h2>
                <span className="text-xs text-slate-500">{cat.titleVi}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((c) => (
                  <ChallengeCard key={c.id} challenge={c} completed={Boolean(completed[c.id])} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
