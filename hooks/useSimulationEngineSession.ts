import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  SimulationStats,
  InspectorData,
  PresetScene,
  ViewMode,
  GravityMode,
  BrushShape,
  ElementDefinition,
} from '../lib/sandspiel/types';
import { SimulationEngine } from '../lib/sandspiel/simulation-engine';
import { customElementStore } from '../lib/sandspiel/custom-element-store';
import { PRESET_SCENES } from '../lib/sandspiel/presets';

const SIM_WIDTH = 220;
const SIM_HEIGHT = 150;

const DEFAULT_STATS: SimulationStats = {
  fps: 60,
  particleCount: 0,
  stepTimeMs: 0,
  renderTimeMs: 0,
  isWorkerActive: true,
};

export interface SessionEngineProps {
  onElementsUpdated: (elements: ElementDefinition[]) => void;
}

export function useSimulationEngineSession({ onElementsUpdated }: SessionEngineProps) {
  const [telemetry, setTelemetry] = useState<{
    stats: SimulationStats;
    inspectorData: InspectorData | null;
  }>({
    stats: DEFAULT_STATS,
    inspectorData: null,
  });

  const engineRef = useRef<SimulationEngine | null>(null);
  const onElementsUpdatedRef = useRef(onElementsUpdated);

  useEffect(() => {
    onElementsUpdatedRef.current = onElementsUpdated;
  }, [onElementsUpdated]);

  const handleFrameStats = useCallback((stats: SimulationStats) => {
    setTelemetry((prev) => ({ ...prev, stats }));
  }, []);

  const handleInspectData = useCallback((inspectorData: InspectorData | null) => {
    setTelemetry((prev) => ({ ...prev, inspectorData }));
  }, []);

  const initCanvas = useCallback(
    (canvasEl: HTMLCanvasElement) => {
      const isEngineAlreadyCreated = Boolean(engineRef.current);
      if (isEngineAlreadyCreated) return;

      const simEngine = new SimulationEngine({
        width: SIM_WIDTH,
        height: SIM_HEIGHT,
        onFrame: handleFrameStats,
        onInspect: handleInspectData,
      });

      simEngine.init(
        canvasEl,
        customElementStore.getAllElements(),
        customElementStore.getAllReactions()
      );
      const defaultScene = PRESET_SCENES[1];
      const setup = defaultScene.setup(SIM_WIDTH, SIM_HEIGHT);
      simEngine.loadState(setup.types, setup.temps);

      engineRef.current = simEngine;
    },
    [handleFrameStats, handleInspectData]
  );

  useEffect(() => {
    const unsub = customElementStore.subscribe(() => {
      const updatedElements = customElementStore.getAllElements();
      onElementsUpdatedRef.current(updatedElements);
      engineRef.current?.updateRegistry(updatedElements, customElementStore.getAllReactions());
    });

    return () => {
      unsub();
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, []);

  const syncActiveElement = useCallback((elementId: number, isEraser: boolean) => {
    const activeId = isEraser ? 41 : elementId;
    engineRef.current?.setActiveElement(activeId);
  }, []);

  const syncBrush = useCallback((size: number, shape: BrushShape) => {
    engineRef.current?.setBrushSize(size);
    engineRef.current?.setBrushShape(shape);
  }, []);

  const syncPause = useCallback((paused: boolean) => {
    engineRef.current?.setPaused(paused);
  }, []);

  const syncSpeed = useCallback((speed: number) => {
    engineRef.current?.setSpeed(speed);
  }, []);

  const syncViewMode = useCallback((mode: ViewMode) => {
    engineRef.current?.setViewMode(mode);
  }, []);

  const syncGravity = useCallback((mode: GravityMode) => {
    const hasEngine = Boolean(engineRef.current);
    if (!hasEngine) return;

    if (mode === 'normal') engineRef.current?.setGravity(0, 1);
    else if (mode === 'zero') engineRef.current?.setGravity(0, 0);
    else if (mode === 'inverted') engineRef.current?.setGravity(0, -1);
    else if (mode === 'right') engineRef.current?.setGravity(1, 0);
  }, []);

  const syncAmbientTemp = useCallback((temp: number) => {
    engineRef.current?.setAmbientTemp(temp);
  }, []);

  const stepOnce = useCallback(() => {
    engineRef.current?.stepOnce();
  }, []);

  const clearCanvas = useCallback(() => {
    engineRef.current?.clear();
  }, []);

  const loadPreset = useCallback((preset: PresetScene) => {
    const hasEngine = Boolean(engineRef.current);
    if (!hasEngine) return;

    const { types, temps } = preset.setup(SIM_WIDTH, SIM_HEIGHT);
    engineRef.current?.loadState(types, temps);
  }, []);

  const exportScreenshot = useCallback(() => {
    const hasEngine = Boolean(engineRef.current);
    if (!hasEngine) return;

    const dataUrl = engineRef.current?.exportPng();
    const hasDataUrl = Boolean(dataUrl);
    if (!hasDataUrl) return;

    const link = document.createElement('a');
    link.download = `sandspiel-snapshot-${Date.now()}.png`;
    link.href = dataUrl!;
    link.click();
  }, []);

  const handlePointerDown = useCallback((x: number, y: number) => {
    engineRef.current?.pointerDown(x, y);
  }, []);

  const handlePointerMove = useCallback((x: number, y: number) => {
    engineRef.current?.pointerMove(x, y);
  }, []);

  const handlePointerUp = useCallback(() => {
    engineRef.current?.pointerUp();
  }, []);

  const handlePointerLeave = useCallback(() => {
    engineRef.current?.pointerLeave();
  }, []);

  const engineActions = useMemo(
    () => ({
      initCanvas,
      syncActiveElement,
      syncBrush,
      syncPause,
      syncSpeed,
      syncViewMode,
      syncGravity,
      syncAmbientTemp,
      stepOnce,
      clearCanvas,
      loadPreset,
      exportScreenshot,
      handlePointerDown,
      handlePointerMove,
      handlePointerUp,
      handlePointerLeave,
    }),
    [
      initCanvas,
      syncActiveElement,
      syncBrush,
      syncPause,
      syncSpeed,
      syncViewMode,
      syncGravity,
      syncAmbientTemp,
      stepOnce,
      clearCanvas,
      loadPreset,
      exportScreenshot,
      handlePointerDown,
      handlePointerMove,
      handlePointerUp,
      handlePointerLeave,
    ]
  );

  return [telemetry, engineActions] as const;
}
