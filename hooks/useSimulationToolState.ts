import { useState, useCallback, useMemo } from 'react';
import { ElementDefinition, BrushShape } from '../lib/sandspiel/types';
import { BASE_ELEMENTS, getElementByKey, getElement } from '../lib/sandspiel/elements';
import { customElementStore } from '../lib/sandspiel/custom-element-store';

export interface SimulationToolState {
  allElements: ElementDefinition[];
  selectedElement: ElementDefinition;
  isEraser: boolean;
  brushSize: number;
  brushShape: BrushShape;
  eraserElement: ElementDefinition | undefined;
}

export function useSimulationToolState() {
  const [toolState, setToolState] = useState<SimulationToolState>(() => ({
    allElements: customElementStore.getAllElements(),
    selectedElement: getElementByKey('sand') || BASE_ELEMENTS[6],
    isEraser: false,
    brushSize: 3,
    brushShape: 'circle',
    eraserElement: getElement(41),
  }));

  const setSelectedElement = useCallback((element: ElementDefinition) => {
    setToolState((prev) => ({ ...prev, selectedElement: element, isEraser: false }));
  }, []);

  const setIsEraser = useCallback((isEraser: boolean) => {
    setToolState((prev) => ({ ...prev, isEraser }));
  }, []);

  const setBrushSize = useCallback((brushSize: number) => {
    setToolState((prev) => ({ ...prev, brushSize }));
  }, []);

  const setBrushShape = useCallback((brushShape: BrushShape) => {
    setToolState((prev) => ({ ...prev, brushShape }));
  }, []);

  const setAllElements = useCallback((allElements: ElementDefinition[]) => {
    setToolState((prev) => ({ ...prev, allElements }));
  }, []);

  const toolActions = useMemo(
    () => ({
      setSelectedElement,
      setIsEraser,
      setBrushSize,
      setBrushShape,
      setAllElements,
    }),
    [setSelectedElement, setIsEraser, setBrushSize, setBrushShape, setAllElements]
  );

  return [toolState, toolActions] as const;
}
