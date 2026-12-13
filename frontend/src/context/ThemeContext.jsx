'use client';

import { useTheme as useNextTheme } from 'next-themes';

export function ThemeProvider({ children }) {
  return children;
}

export function useTheme() {
  const { resolvedTheme, setTheme } = useNextTheme();
  const isDark = (resolvedTheme || 'dark') === 'dark';

  return {
    theme: isDark ? 'dark' : 'light',
    isDark,
    setTheme,
    toggleTheme: () => setTheme(isDark ? 'light' : 'dark'),
  };
}
