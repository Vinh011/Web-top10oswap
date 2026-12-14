'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LockOpen,
  Lock,
  Terminal,
  Compass,
  Settings,
  Box,
  UserCheck,
  Link2,
  Activity,
  Server,
  ArrowUpRight,
  ChevronDown,
  X,
  Target,
  ShieldAlert,
  Play,
  CheckCircle2,
  ExternalLink,
  KeyRound,
} from 'lucide-react';
import { CHALLENGES } from '@/data/challenges.js';
import { OWASP_CATEGORIES } from '@/data/owaspCategories.js';
import { useProgress } from '@/context/ProgressContext.jsx';
import ChallengeCard from '@/components/ChallengeCard.jsx';
import DifficultyBadge from '@/components/DifficultyBadge.jsx';

const DIFF_FILTERS = [
  { key: 'All', label: 'All' },
  { key: 'Easy', label: 'Easy' },
  { key: 'Medium', label: 'Medium' },
  { key: 'Hard', label: 'Hard' },
] as const;

const TYPED_ROLES = [
  'Black-box & White-box Web Pentesting',
  'A01 Live E-Commerce Sandbox (NovaTech Store)',
  'Isolated Multi-Container Docker Lab (A10 SSRF)',
];

const OWASP_TICKER = [
  'A01 BROKEN ACCESS CONTROL',
  'A02 CRYPTOGRAPHIC FAILURES',
  'A03 INJECTION',
  'A04 INSECURE DESIGN',
  'A05 SECURITY MISCONFIGURATION',
  'A06 VULNERABLE COMPONENTS',
  'A07 AUTH FAILURES',
  'A08 INTEGRITY FAILURES',
  'A09 LOGGING & MONITORING',
  'A10 SSRF',
];

interface BentoMeta {
  shortTitle: string;
  tagline: string;
  Icon: React.ComponentType<{ className?: string }>;
  spanClass: string;
}

const BENTO_META: Record<string, BentoMeta> = {
  A01: {
    shortTitle: 'Broken Access Control',
    tagline:
      'Exploit broken object-level authorization, IDOR, mass assignment, and privilege escalation vulnerabilities.',
    Icon: LockOpen,
    spanClass: 'sm:col-span-2 lg:col-span-2',
  },
  A02: {
    shortTitle: 'Cryptographic Failures',
    tagline: 'Sensitive data exposure, weak JWT secrets & AES-CTR bit-flipping',
    Icon: Lock,
    spanClass: 'col-span-1',
  },
  A03: {
    shortTitle: 'Injection',
    tagline: 'Union/Blind SQLi & OS Command Injection',
    Icon: Terminal,
    spanClass: 'col-span-1',
  },
  A04: {
    shortTitle: 'Insecure Design',
    tagline: 'Flawed checkout workflow, OTP & business logic',
    Icon: Compass,
    spanClass: 'col-span-1',
  },
  A05: {
    shortTitle: 'Security Misconfiguration',
    tagline: 'Exposed .env, CORS & verbose debug traces',
    Icon: Settings,
    spanClass: 'col-span-1',
  },
  A06: {
    shortTitle: 'Vulnerable Components',
    tagline: 'Outdated lodash@4.17.4, SSTI & prototype pollution',
    Icon: Box,
    spanClass: 'col-span-1',
  },
  A07: {
    shortTitle: 'Auth Failures',
    tagline: 'Brute-force login, reset tokens & session fixation',
    Icon: UserCheck,
    spanClass: 'col-span-1',
  },
  A08: {
    shortTitle: 'Integrity Failures',
    tagline: 'Insecure deserialization (CVE-2017-5941) & unsigned blobs',
    Icon: Link2,
    spanClass: 'col-span-1',
  },
  A09: {
    shortTitle: 'Logging & Monitoring',
    tagline: 'Insufficient audit logs, CRLF injection & triage',
    Icon: Activity,
    spanClass: 'col-span-1',
  },
  A10: {
    shortTitle: 'SSRF',
    tagline: 'Server-Side Request Forgery, isolated internal-service & loopback denylist bypass',
    Icon: Server,
    spanClass: 'sm:col-span-2 lg:col-span-2',
  },
};

const SEVERITY_BADGE: Record<string, string> = {
  Critical: 'border-rose-500/35 bg-rose-500/10 text-rose-600 dark:text-rose-400',
  High: 'border-amber-500/35 bg-amber-500/10 text-amber-600 dark:text-amber-400',
  Medium: 'border-sky-500/35 bg-sky-500/10 text-sky-600 dark:text-sky-400',
};

function A01StoreWireframe() {
  return (
    <svg
      viewBox="0 0 210 140"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-2 right-3 hidden h-36 w-52 opacity-40 transition duration-500 group-hover:opacity-70 sm:block"
    >
      <rect x="6" y="8" width="198" height="126" rx="10" stroke="currentColor" strokeWidth="1.2" />
      <line x1="6" y1="26" x2="204" y2="26" stroke="currentColor" strokeWidth="1" />
      <circle cx="18" cy="17" r="2.5" fill="currentColor" />
      <circle cx="27" cy="17" r="2.5" fill="currentColor" />
      <circle cx="36" cy="17" r="2.5" fill="currentColor" />
      <rect x="18" y="38" width="32" height="82" rx="4" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <line x1="24" y1="50" x2="44" y2="50" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      <line x1="24" y1="60" x2="40" y2="60" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
      <line x1="24" y1="70" x2="42" y2="70" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
      <rect x="60" y="38" width="132" height="36" rx="6" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1" />
      <rect x="60" y="82" width="39" height="38" rx="6" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1" />
      <rect x="106" y="82" width="39" height="38" rx="6" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1" />
      <rect x="152" y="82" width="40" height="38" rx="6" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

function A10NetworkDiagram() {
  return (
    <svg
      viewBox="0 0 220 120"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute bottom-2 right-5 hidden h-28 w-52 opacity-40 transition duration-500 group-hover:opacity-75 sm:block"
    >
      <rect x="8" y="42" width="42" height="34" rx="6" stroke="currentColor" strokeWidth="1.2" />
      <line x1="8" y1="52" x2="50" y2="52" stroke="currentColor" strokeWidth="1" />
      <circle cx="15" cy="47" r="1.5" fill="currentColor" />
      <circle cx="21" cy="47" r="1.5" fill="currentColor" />
      <path d="M52 59H84" stroke="currentColor" strokeWidth="1.2" />
      <path d="M80 55L85 59L80 63" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="88" y="44" width="40" height="14" rx="3" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.08" />
      <rect x="88" y="61" width="40" height="14" rx="3" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.08" />
      <circle cx="95" cy="51" r="1.5" fill="currentColor" />
      <circle cx="95" cy="68" r="1.5" fill="currentColor" />
      <path d="M108 42V22" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 3" />
      <rect x="88" y="6" width="40" height="14" rx="4" stroke="currentColor" strokeWidth="1.1" />
      <path d="M130 59H162" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
      <path d="M158 55L163 59L158 63" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="166" y="42" width="44" height="34" rx="6" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" />
      <line x1="174" y1="54" x2="202" y2="54" stroke="currentColor" strokeWidth="1.2" />
      <line x1="174" y1="62" x2="196" y2="62" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
      <path d="M108 78V96" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 3" />
      <rect x="88" y="98" width="40" height="14" rx="4" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

function TypedSubtitle() {
  const [roleIdx, setRoleIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = TYPED_ROLES[roleIdx];
    const delay = deleting ? 26 : charCount === current.length ? 2200 : 42;
    const timer = setTimeout(() => {
      if (!deleting && charCount < current.length) {
        setCharCount((c) => c + 1);
      } else if (!deleting && charCount === current.length) {
        setDeleting(true);
      } else if (deleting && charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setRoleIdx((i) => (i + 1) % TYPED_ROLES.length);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [charCount, deleting, roleIdx]);

  return (
    <div className="mt-2.5 flex items-center gap-2 font-mono text-xs text-emerald-600 dark:text-emerald-400 sm:text-sm">
      <span className="text-zinc-400 dark:text-zinc-500">&gt;</span>
      <span>{TYPED_ROLES[roleIdx].slice(0, charCount)}</span>
      <span
        aria-hidden="true"
        className="animate-caret inline-block h-4 w-2 rounded-[2px] bg-emerald-500 dark:bg-emerald-400"
      />
    </div>
  );
}

export default function DashboardPage() {
  const { completed } = useProgress();
  const [difficulty, setDifficulty] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showAllLabs, setShowAllLabs] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!selectedCategory) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.dataset.modalOpen = 'true';

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setSelectedCategory(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      delete document.documentElement.dataset.modalOpen;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedCategory]);

  const visibleChallenges = useMemo(
    () =>
      difficulty === 'All'
        ? CHALLENGES
        : CHALLENGES.filter((c: { difficulty: string }) => c.difficulty === difficulty),
    [difficulty]
  );

  const activeCategoryObj = useMemo(
    () => OWASP_CATEGORIES.find((cat) => cat.code === selectedCategory) || null,
    [selectedCategory]
  );

  const activeCategoryChallenges = useMemo(
    () =>
      selectedCategory
        ? visibleChallenges.filter((c: { owasp: string }) => c.owasp === selectedCategory)
        : [],
    [visibleChallenges, selectedCategory]
  );

  const allActiveCategoryChallenges = useMemo(
    () =>
      selectedCategory
        ? CHALLENGES.filter((c: { owasp: string }) => c.owasp === selectedCategory)
        : [],
    [selectedCategory]
  );

  const startLabTarget = useMemo(() => {
    if (!activeCategoryObj) return { href: '/', label: 'Bắt đầu Lab' };
    if (activeCategoryObj.startHref) {
      return {
        href: activeCategoryObj.startHref,
        label: activeCategoryObj.startLabel || 'Bắt đầu Lab',
      };
    }
    const list =
      activeCategoryChallenges.length > 0
        ? activeCategoryChallenges
        : allActiveCategoryChallenges;
    const firstPending =
      list.find((c: { id: string }) => !completed[c.id]) || list[0];
    return {
      href: firstPending ? `/challenge/${firstPending.id}` : '/',
      label: `Bắt đầu Lab ${activeCategoryObj.code}`,
    };
  }, [activeCategoryObj, activeCategoryChallenges, allActiveCategoryChallenges, completed]);

  function handleCardMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const spotlight = e.currentTarget.querySelector<HTMLDivElement>('[data-spotlight]');
    if (!spotlight) return;
    const rect = e.currentTarget.getBoundingClientRect();
    spotlight.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    spotlight.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-9 sm:px-6 sm:pt-11">
      {/* Compact High-Craft Hero */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          LOCALHOST ISOLATED · 34 HANDS-ON LABS · OWASP 2021
        </div>

        <h1 className="font-heading mt-4 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-[42px] dark:text-white">
          OWASP Top 10 <span className="text-gradient">Security Lab</span>
        </h1>

        <TypedSubtitle />

        <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-[15px] dark:text-zinc-400">
          Interactive vulnerability labs and real-world exploitation sandboxes for modern web security.
        </p>

        {/* Difficulty Filter Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {DIFF_FILTERS.map((f) => {
              const active = difficulty === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setDifficulty(f.key)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm dark:border-white/20 dark:bg-white/10 dark:text-white'
                      : 'border-zinc-200/90 bg-white/70 text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-zinc-200'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <span className="hidden font-mono text-[11px] text-zinc-400 dark:text-zinc-500 sm:inline">
            Bấm từng thẻ A01–A10 để xem mục tiêu &amp; bắt đầu · Nhấn{' '}
            <kbd className="rounded border border-zinc-300/80 px-1.5 py-0.5 text-[10px] dark:border-white/10">
              Ctrl K
            </kbd>{' '}
            để tìm nhanh
          </span>
        </div>
      </motion.div>

      {/* Asymmetric 4-Column OWASP Top 10 Bento Grid */}
      <section aria-label="OWASP Top 10 Categories" className="mt-7">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OWASP_CATEGORIES.map((cat, idx) => {
            const meta = BENTO_META[cat.code];
            const Icon = meta.Icon;
            const catChallenges = visibleChallenges.filter(
              (c: { owasp: string }) => c.owasp === cat.code
            );
            const allCatChallenges = CHALLENGES.filter(
              (c: { owasp: string }) => c.owasp === cat.code
            );
            const isFeaturedA01 = cat.code === 'A01';
            const isSelected = selectedCategory === cat.code;
            const isDimmed = difficulty !== 'All' && catChallenges.length === 0;

            return (
              <motion.div
                key={cat.code}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: isDimmed ? 0.45 : 1, y: 0 }}
                transition={{
                  duration: 0.36,
                  delay: idx * 0.03,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={meta.spanClass}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onMouseMove={handleCardMouseMove}
                  onClick={() => setSelectedCategory(cat.code)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedCategory(cat.code);
                    }
                  }}
                  className={`card-lift group relative flex h-full min-h-[172px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-5 text-left backdrop-blur-md ${
                    isFeaturedA01
                      ? 'border-emerald-500/45 bg-gradient-to-br from-emerald-500/12 via-white/90 to-white/95 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18),0_0_36px_rgba(16,185,129,0.12)] hover:border-emerald-400/80 dark:from-emerald-950/55 dark:via-[#0b0e0f]/90 dark:to-[#0a0a0d]/95'
                      : isSelected
                        ? 'border-indigo-500/60 bg-white/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_0_28px_rgba(99,102,241,0.18)] dark:bg-[#0e0e13]/90'
                        : 'border-zinc-200/90 bg-white/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.75)] hover:border-zinc-300 hover:bg-white dark:border-white/[0.09] dark:bg-white/[0.025] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.075)] dark:hover:border-white/[0.18] dark:hover:bg-white/[0.045]'
                  }`}
                >
                {/* Mouse-tracking radial spotlight glow (isolated leaf layer for 60fps) */}
                <div
                  data-spotlight
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
                  style={{
                    background: isFeaturedA01
                      ? 'radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(52, 211, 153, 0.16), transparent 70%)'
                      : 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(56, 189, 248, 0.12), transparent 70%)',
                  }}
                />

                {isFeaturedA01 && (
                  <div className="text-emerald-600/80 dark:text-emerald-400/70">
                    <A01StoreWireframe />
                  </div>
                )}
                {cat.code === 'A10' && (
                  <div className="text-zinc-500 dark:text-zinc-400">
                    <A10NetworkDiagram />
                  </div>
                )}

                {/* Top Row */}
                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-mono text-xs font-medium ${
                        isFeaturedA01
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {cat.code}
                    </span>

                    {isFeaturedA01 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        Live Shop Demo
                      </span>
                    )}
                  </div>

                  <Icon
                    className={`h-5 w-5 shrink-0 transition ${
                      isFeaturedA01
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-zinc-400 group-hover:text-zinc-700 dark:text-zinc-500 dark:group-hover:text-zinc-200'
                    }`}
                  />
                </div>

                {/* Middle */}
                <div
                  className={`relative z-10 mt-3 ${
                    isFeaturedA01 || cat.code === 'A10' ? 'max-w-[66%]' : ''
                  }`}
                >
                  <h2 className="font-heading text-base font-bold leading-snug text-zinc-950 transition group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-300">
                    {meta.shortTitle}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {meta.tagline}
                  </p>
                </div>

                {/* Bottom */}
                <div className="relative z-10 mt-5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {allCatChallenges.map((c: { id: string; difficulty: string }) => {
                      const done = Boolean(completed[c.id]);
                      const matchesFilter =
                        difficulty === 'All' || c.difficulty === difficulty;
                      return (
                        <span
                          key={c.id}
                          title={`${c.id} (${c.difficulty})`}
                          className={`h-2 w-2 rounded-full transition-all ${
                            done
                              ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]'
                              : matchesFilter
                                ? 'bg-emerald-500/55 dark:bg-emerald-400/50'
                                : 'bg-zinc-300 dark:bg-zinc-700'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <span className="font-mono text-[11px] text-zinc-400 opacity-0 transition-opacity duration-150 group-hover:opacity-100 dark:text-zinc-500">
                    Xem mục tiêu →
                  </span>
                </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Hairline divider + subtle seamless OWASP ticker marquee */}
      <div className="mt-10">
        <div className="hairline" />
        <div className="overflow-hidden py-3.5">
          <div className="animate-marquee flex items-center gap-8 font-mono text-[11px] tracking-[0.18em] text-zinc-400 dark:text-zinc-600">
            {[...OWASP_TICKER, ...OWASP_TICKER].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
                <span>{item}</span>
                <span className="h-1 w-1 rounded-full bg-emerald-500/60" />
              </span>
            ))}
          </div>
        </div>
        <div className="hairline" />
      </div>

      {/* Briefing Modal rendered via Portal directly on document.body above Navbar */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {activeCategoryObj && (
              <motion.div
                data-lenis-prevent
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSelectedCategory(null)}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md sm:p-6"
              >
                <motion.div
                  data-lenis-prevent
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="briefing-title"
                  initial={{ opacity: 0, scale: 0.95, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative max-h-[85vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-3xl border border-zinc-200/90 bg-white/95 p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_25px_70px_rgba(0,0,0,0.5)] scrollbar-thin dark:border-white/10 dark:bg-[#0b0b0e]/95 sm:p-8"
                >
                  {/* Modal Header */}
                  <div className="flex items-start justify-between gap-4 border-b border-zinc-200/80 pb-5 dark:border-white/10">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          {activeCategoryObj.code}:2021
                        </span>
                        {activeCategoryObj.severity && (
                          <span
                            className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                              SEVERITY_BADGE[activeCategoryObj.severity] || SEVERITY_BADGE.High
                            }`}
                          >
                            {activeCategoryObj.severity}
                          </span>
                        )}
                        {activeCategoryObj.labMode && (
                          <span className="rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                            {activeCategoryObj.labMode}
                          </span>
                        )}
                      </div>

                      <h2
                        id="briefing-title"
                        className="font-heading mt-3 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white"
                      >
                        {activeCategoryObj.title}
                      </h2>
                      <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                        {activeCategoryObj.titleVi}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedCategory(null)}
                      aria-label="Đóng thông tin lỗ hổng"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 text-zinc-500 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-white/10 dark:text-zinc-400 dark:hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Section 1: Thông tin lỗ hổng & Tác động */}
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-4 dark:border-white/[0.08] dark:bg-white/[0.025]">
                      <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                        <ShieldAlert className="h-4 w-4 text-emerald-500" />
                        Tổng quan lỗ hổng
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {activeCategoryObj.summary}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-4 dark:border-white/[0.08] dark:bg-white/[0.025]">
                      <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                        <Activity className="h-4 w-4 text-indigo-400" />
                        Tác động thực tế
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {activeCategoryObj.impact}
                      </p>
                      {activeCategoryObj.credentialsHint && (
                        <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 font-mono text-xs text-emerald-700 dark:text-emerald-300">
                          <KeyRound className="h-3.5 w-3.5 shrink-0" />
                          <span>{activeCategoryObj.credentialsHint}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Section 2: Mục tiêu thực hành */}
                  {activeCategoryObj.objectives && activeCategoryObj.objectives.length > 0 && (
                    <div className="mt-5 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-5 dark:border-white/[0.08] dark:bg-white/[0.025]">
                      <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
                        <Target className="h-4 w-4 text-emerald-500" />
                        Mục tiêu thực hành ({activeCategoryObj.objectives.length} nhiệm vụ)
                      </h3>
                      <ol className="mt-3 space-y-2.5">
                        {activeCategoryObj.objectives.map((obj: string, index: number) => (
                          <li
                            key={index}
                            className="flex items-start gap-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300"
                          >
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                              {index + 1}
                            </span>
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Section 3: Danh sách thử thách & Nộp flag trong nhóm */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Các thử thách chi tiết &amp; Nộp Flag ({allActiveCategoryChallenges.length})
                      </h3>
                      <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                        {
                          allActiveCategoryChallenges.filter((c: { id: string }) =>
                            Boolean(completed[c.id])
                          ).length
                        }
                        /{allActiveCategoryChallenges.length} hoàn thành
                      </span>
                    </div>

                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {allActiveCategoryChallenges.map(
                        (c: { id: string; title: string; difficulty: string }) => {
                          const done = Boolean(completed[c.id]);
                          return (
                            <Link
                              key={c.id}
                              href={`/challenge/${c.id}`}
                              onClick={() => setSelectedCategory(null)}
                              className="group/item flex items-center justify-between gap-2 rounded-xl border border-zinc-200/80 bg-white/70 px-3.5 py-2.5 text-xs transition hover:border-emerald-500/50 dark:border-white/[0.08] dark:bg-white/[0.025] dark:hover:border-emerald-500/40"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <CheckCircle2
                                  className={`h-4 w-4 shrink-0 ${
                                    done
                                      ? 'text-emerald-500'
                                      : 'text-zinc-300 dark:text-zinc-700'
                                  }`}
                                />
                                <span className="truncate font-medium text-zinc-800 group-hover/item:text-emerald-600 dark:text-zinc-200 dark:group-hover/item:text-emerald-400">
                                  {c.title}
                                </span>
                              </div>
                              <DifficultyBadge difficulty={c.difficulty} />
                            </Link>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* Action Footer: Primary Start Lab CTA */}
                  <div className="mt-7 flex flex-col-reverse gap-3 border-t border-zinc-200/80 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
                    <a
                      href={activeCategoryObj.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 font-mono text-xs text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                    >
                      Tài liệu OWASP {activeCategoryObj.code}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <div className="flex flex-wrap items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(null)}
                        className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-600 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-white/10 dark:text-zinc-400 dark:hover:text-white"
                      >
                        Đóng
                      </button>

                      <Link
                        href={startLabTarget.href}
                        onClick={() => setSelectedCategory(null)}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-400 px-6 py-2.5 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        {startLabTarget.label}
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Optional All 34 Labs Accordion Toggle */}
      <div className="mt-8 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setShowAllLabs((v) => !v)}
          className="glass inline-flex items-center gap-2 rounded-full px-5 py-2 font-mono text-xs font-medium text-zinc-600 transition hover:border-emerald-500/40 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400"
        >
          <span>
            {showAllLabs
              ? 'Thu gọn danh sách bài lab'
              : `Xem toàn bộ ${visibleChallenges.length} bài thực hành`}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${showAllLabs ? 'rotate-180' : ''}`}
          />
        </button>

        <AnimatePresence>
          {showAllLabs && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-8 flex w-full flex-col gap-10"
            >
              {OWASP_CATEGORIES.map((cat) => {
                const items = visibleChallenges.filter(
                  (c: { owasp: string }) => c.owasp === cat.code
                );
                if (items.length === 0) return null;
                return (
                  <section key={cat.code}>
                    <div className="mb-4 flex items-baseline gap-3">
                      <h2 className="font-mono text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        <span className="text-emerald-500">{cat.code}</span> · {cat.title}
                      </h2>
                      <span className="text-xs text-zinc-500">{cat.titleVi}</span>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((c: { id: string }) => (
                        <ChallengeCard
                          key={c.id}
                          challenge={c}
                          completed={Boolean(completed[c.id])}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
