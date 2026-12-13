'use client';

import { useEffect } from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import Lenis from 'lenis';
import ScrollProgress from './ScrollProgress';
import CommandPalette from './CommandPalette';
import BackToTop from './BackToTop';

function LenisSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      prevent: (node) => {
        if (!node) return false;
        if (document.documentElement.dataset.modalOpen === 'true') return true;
        if (typeof ShadowRoot !== 'undefined' && node.getRootNode?.() instanceof ShadowRoot) {
          return true;
        }
        let el: HTMLElement | null =
          node instanceof HTMLElement ? node : (node as Node).parentElement;
        while (el && el !== document.body && el !== document.documentElement) {
          if (
            el.hasAttribute('data-lenis-prevent') ||
            el.hasAttribute('data-lenis-prevent-wheel') ||
            el.tagName === 'NEXTJS-PORTAL' ||
            Boolean(el.shadowRoot)
          ) {
            return true;
          }
          const style = window.getComputedStyle(el);
          const overflowY = style.overflowY;
          if (
            (overflowY === 'auto' || overflowY === 'scroll') &&
            el.scrollHeight > el.clientHeight + 1
          ) {
            return true;
          }
          el = el.parentElement;
        }
        return false;
      },
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return null;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <LenisSmoothScroll />
      <ScrollProgress />
      <div className="noise-overlay" aria-hidden="true" />
      {children}
      <CommandPalette />
      <BackToTop />
    </NextThemesProvider>
  );
}
