import Navbar from '@/components/Navbar.jsx';
import { ProgressProvider } from '@/context/ProgressContext.jsx';
import { ThemeProvider } from '@/context/ThemeContext.jsx';

export default function LabLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ThemeProvider>
      <ProgressProvider>
        <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#f6f6f7] text-zinc-900 dark:bg-[#050506] dark:text-[#ececf0]">
          {/* Layered Canvas: 56x56 technical grid + radial vignette fade */}
          <div
            aria-hidden="true"
            className="grid-bg mask-fade pointer-events-none fixed inset-0 z-0"
          />

          {/* Slow-drifting ambient glow orbs (emerald + sky/indigo) */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed -left-28 -top-28 z-0 h-[34rem] w-[34rem] rounded-full bg-emerald-500/12 blur-[140px] animate-drift dark:bg-emerald-500/14"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed -right-24 top-12 z-0 h-[30rem] w-[30rem] rounded-full bg-indigo-500/10 blur-[140px] animate-glow dark:bg-indigo-500/14"
          />

          <Navbar />
          <main className="relative flex-1">{children}</main>

          <footer className="relative mt-16">
            <div className="hairline" />
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 font-mono text-xs text-zinc-500 sm:flex-row sm:px-6">
              <span>
                <span className="text-amber-600 dark:text-amber-400">⚠ LOCAL-ONLY:</span> VulnLab cố ý chứa lỗ hổng bảo mật — không expose ra Internet.
              </span>
              <span className="text-zinc-400 dark:text-zinc-600">
                Next.js · TypeScript · Tailwind v4 · OWASP Top 10:2021
              </span>
            </div>
          </footer>
        </div>
      </ProgressProvider>
    </ThemeProvider>
  );
}
