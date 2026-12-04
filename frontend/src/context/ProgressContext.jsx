import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'vulnlab_progress_v1';
const ProgressContext = createContext(null);

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function ProgressProvider({ children }) {
  const [completed, setCompleted] = useState(loadInitial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      // localStorage unavailable (private mode etc.) — progress just won't persist.
    }
  }, [completed]);

  const markCompleted = useCallback((challengeId) => {
    setCompleted((prev) => (prev[challengeId] ? prev : { ...prev, [challengeId]: Date.now() }));
  }, []);

  const resetProgress = useCallback(() => setCompleted({}), []);

  return (
    <ProgressContext.Provider value={{ completed, markCompleted, resetProgress }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within a ProgressProvider');
  return ctx;
}
