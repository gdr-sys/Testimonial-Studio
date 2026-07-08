import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'testimonial-studio-state';

export function usePersistedState<T>(defaultValue: T | (() => T)): [T, React.Dispatch<React.SetStateAction<T>>, () => void] {
  const getDefaultValue = (): T => {
    if (typeof defaultValue === 'function') {
      return (defaultValue as () => T)();
    }
    return defaultValue;
  };

  const [state, setState] = useState<T>(() => {
    const def = getDefaultValue();
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Merge with defaults to handle new fields
        if (typeof def === 'object' && def !== null) {
          return { ...def, ...parsed };
        }
        return parsed;
      }
    } catch {
      // ignore parse errors
    }
    return def;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const reset = useCallback(() => {
    const def = getDefaultValue();
    setState(def);
    localStorage.removeItem(STORAGE_KEY);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [state, setState, reset];
}
