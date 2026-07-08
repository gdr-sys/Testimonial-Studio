import { useState, useCallback, useRef } from 'react';

const MAX_HISTORY = 50;

interface UseHistoryReturn<T> {
  state: T;
  setState: (newState: T | ((prev: T) => T)) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  clearHistory: () => void;
}

export function useHistory<T>(initialState: T): UseHistoryReturn<T> {
  const [state, setStateInternal] = useState<T>(initialState);
  const historyRef = useRef<T[]>([initialState]);
  const indexRef = useRef<number>(0);
  const isUndoRedoRef = useRef<boolean>(false);

  const setState = useCallback((newState: T | ((prev: T) => T)) => {
    setStateInternal((prev) => {
      const next = typeof newState === 'function' 
        ? (newState as (prev: T) => T)(prev) 
        : newState;

      // Don't record if this is an undo/redo action
      if (isUndoRedoRef.current) {
        isUndoRedoRef.current = false;
        return next;
      }

      // Check if state actually changed
      if (JSON.stringify(prev) === JSON.stringify(next)) {
        return prev;
      }

      // Truncate history if we're not at the end
      const newHistory = historyRef.current.slice(0, indexRef.current + 1);
      newHistory.push(next);

      // Limit history size
      if (newHistory.length > MAX_HISTORY) {
        newHistory.shift();
      } else {
        indexRef.current++;
      }

      historyRef.current = newHistory;
      return next;
    });
  }, []);

  const undo = useCallback(() => {
    if (indexRef.current > 0) {
      indexRef.current--;
      isUndoRedoRef.current = true;
      setStateInternal(historyRef.current[indexRef.current]);
    }
  }, []);

  const redo = useCallback(() => {
    if (indexRef.current < historyRef.current.length - 1) {
      indexRef.current++;
      isUndoRedoRef.current = true;
      setStateInternal(historyRef.current[indexRef.current]);
    }
  }, []);

  const clearHistory = useCallback(() => {
    historyRef.current = [state];
    indexRef.current = 0;
  }, [state]);

  return {
    state,
    setState,
    undo,
    redo,
    canUndo: indexRef.current > 0,
    canRedo: indexRef.current < historyRef.current.length - 1,
    clearHistory,
  };
}
