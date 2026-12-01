import { useEffect, useMemo } from 'react';
import { useSimulationToolState } from './useSimulationToolState';
import { useSimulationControlsState } from './useSimulationControlsState';
import { useSimulationEngineSession } from './useSimulationEngineSession';

export function useSandspielSimulation() {
  const [toolState, toolActions] = useSimulationToolState();
  const [controls, controlActions] = useSimulationControlsState();
  const [telemetry, engineActions] = useSimulationEngineSession({
    onElementsUpdated: toolActions.setAllElements,
  });

  useEffect(() => {
    engineActions.syncActiveElement(toolState.selectedElement.id, toolState.isEraser);
    engineActions.syncBrush(toolState.brushSize, toolState.brushShape);
    engineActions.syncPause(controls.isPaused);
    engineActions.syncSpeed(controls.simSpeed);
    engineActions.syncViewMode(controls.viewMode);
    engineActions.syncGravity(controls.gravityMode);
    engineActions.syncAmbientTemp(controls.ambientTemp);
  }, [
    toolState.selectedElement.id,
    toolState.isEraser,
    toolState.brushSize,
    toolState.brushShape,
    controls.isPaused,
    controls.simSpeed,
    controls.viewMode,
    controls.gravityMode,
    controls.ambientTemp,
    engineActions,
  ]);

  const state = useMemo(
    () => ({
      allElements: toolState.allElements,
      selectedElement: toolState.selectedElement,
      isEraser: toolState.isEraser,
      brushSize: toolState.brushSize,
      brushShape: toolState.brushShape,
      eraserElement: toolState.eraserElement,
      isPaused: controls.isPaused,
      simSpeed: controls.simSpeed,
      viewMode: controls.viewMode,
      gravityMode: controls.gravityMode,
      ambientTemp: controls.ambientTemp,
      stats: telemetry.stats,
      inspectorData: telemetry.inspectorData,
    }),
    [toolState, controls, telemetry]
  );

  const actions = useMemo(
    () => ({
      setSelectedElement: toolActions.setSelectedElement,
      setIsEraser: toolActions.setIsEraser,
      setBrushSize: toolActions.setBrushSize,
      setBrushShape: toolActions.setBrushShape,
      togglePause: controlActions.togglePause,
      changeSpeed: controlActions.changeSpeed,
      changeViewMode: controlActions.changeViewMode,
      cycleGravity: controlActions.cycleGravity,
      adjustAmbientTemp: controlActions.adjustAmbientTemp,
      initCanvas: engineActions.initCanvas,
      stepOnce: engineActions.stepOnce,
      clearCanvas: engineActions.clearCanvas,
      loadPreset: engineActions.loadPreset,
      exportScreenshot: engineActions.exportScreenshot,
      pointerDown: engineActions.handlePointerDown,
      pointerMove: engineActions.handlePointerMove,
      pointerUp: engineActions.handlePointerUp,
      pointerLeave: engineActions.handlePointerLeave,
    }),
    [toolActions, controlActions, engineActions]
  );

  return [state, actions] as const;
}
