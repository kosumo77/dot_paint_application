import { useState, useCallback } from 'react';
import type { Layer } from '../types';

export function useHistory() {
  const [history, setHistory] = useState<Layer[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const saveToHistory = useCallback((layers: Layer[]) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(JSON.parse(JSON.stringify(layers)));
      if (newHistory.length > 20) newHistory.shift();
      return newHistory;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 19));
  }, [historyIndex]);

  const initHistory = useCallback((layers: Layer[]) => {
    setHistory([JSON.parse(JSON.stringify(layers))]);
    setHistoryIndex(0);
  }, []);

  return {
    history,
    historyIndex,
    setHistoryIndex,
    saveToHistory,
    initHistory,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
  };
}
