import { useState, useCallback, useMemo } from 'react';
import { ViewMode, GravityMode } from '../lib/sandspiel/types';

export interface SimulationControlsState {
  isPaused: boolean;
  simSpeed: number;
  viewMode: ViewMode;
  gravityMode: GravityMode;
  ambientTemp: number;
}

const INITIAL_CONTROLS: SimulationControlsState = {
  isPaused: false,
  simSpeed: 1,
  viewMode: 'natural',
  gravityMode: 'normal',
  ambientTemp: 22,
};

export function useSimulationControlsState() {
  const [controls, setControls] = useState<SimulationControlsState>(INITIAL_CONTROLS);

  const togglePause = useCallback(() => {
    setControls((prev) => ({ ...prev, isPaused: !prev.isPaused }));
  }, []);

  const changeSpeed = useCallback((speed: number) => {
    setControls((prev) => ({ ...prev, simSpeed: speed }));
  }, []);

  const changeViewMode = useCallback((mode: ViewMode) => {
    setControls((prev) => ({ ...prev, viewMode: mode }));
  }, []);

  const cycleGravity = useCallback(() => {
    const modes: GravityMode[] = ['normal', 'zero', 'inverted', 'right'];
    setControls((prev) => {
      const currentIndex = modes.indexOf(prev.gravityMode);
      const nextGravity = modes[(currentIndex + 1) % modes.length];
      return { ...prev, gravityMode: nextGravity };
    });
  }, []);

  const adjustAmbientTemp = useCallback((delta: number) => {
    setControls((prev) => ({
      ...prev,
      ambientTemp: Math.max(-50, Math.min(100, prev.ambientTemp + delta)),
    }));
  }, []);

  const controlActions = useMemo(
    () => ({
      togglePause,
      changeSpeed,
      changeViewMode,
      cycleGravity,
      adjustAmbientTemp,
    }),
    [togglePause, changeSpeed, changeViewMode, cycleGravity, adjustAmbientTemp]
  );

  return [controls, controlActions] as const;
}
