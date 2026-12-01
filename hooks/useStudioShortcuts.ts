import { useEffect } from 'react';
import { ViewMode } from '../lib/sandspiel/types';

export interface ShortcutHandlers {
  isPaused: boolean;
  isEraser: boolean;
  viewMode: ViewMode;
  brushSize: number;
  togglePause: () => void;
  stepOnce: () => void;
  clearCanvas: () => void;
  setIsEraser: (eraser: boolean) => void;
  changeViewMode: (mode: ViewMode) => void;
  setBrushSize: (size: number) => void;
}

export function useStudioShortcuts(handlers: ShortcutHandlers): void {
  const {
    isPaused,
    isEraser,
    viewMode,
    brushSize,
    togglePause,
    stepOnce,
    clearCanvas,
    setIsEraser,
    changeViewMode,
    setBrushSize,
  } = handlers;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement)?.tagName;
      const isInputActive = ['INPUT', 'TEXTAREA', 'SELECT'].includes(targetTag);
      if (isInputActive) return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
      } else if (e.key === 's' || e.key === 'S') {
        if (isPaused) stepOnce();
      } else if (e.key === 'c' || e.key === 'C') {
        clearCanvas();
      } else if (e.key === 'e' || e.key === 'E') {
        setIsEraser(!isEraser);
      } else if (e.key === 't' || e.key === 'T') {
        changeViewMode(viewMode === 'natural' ? 'thermal' : 'natural');
      } else if (e.key === '[') {
        setBrushSize(Math.max(1, brushSize - 1));
      } else if (e.key === ']') {
        setBrushSize(Math.min(20, brushSize + 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isPaused,
    isEraser,
    viewMode,
    brushSize,
    togglePause,
    stepOnce,
    clearCanvas,
    setIsEraser,
    changeViewMode,
    setBrushSize,
  ]);
}
