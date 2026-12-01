import { useState } from 'react';
import { ElementDefinition, ElementCategory } from '../lib/sandspiel/types';

export interface StudioModalsState {
  isCustomModalOpen: boolean;
  elementToEdit: ElementDefinition | null;
  isPresetModalOpen: boolean;
  showQuickGuide: boolean;
  isBottomSheetOpen: boolean;
  bottomSheetCategory: ElementCategory | 'all';
  showMobileInspector: boolean;
}

const INITIAL_MODALS_STATE: StudioModalsState = {
  isCustomModalOpen: false,
  elementToEdit: null,
  isPresetModalOpen: false,
  showQuickGuide: false,
  isBottomSheetOpen: false,
  bottomSheetCategory: 'powder',
  showMobileInspector: false,
};

export function useStudioModals() {
  const [modals, setModals] = useState<StudioModalsState>(INITIAL_MODALS_STATE);

  const openCustomModal = (element: ElementDefinition | null = null) => {
    setModals((prev) => ({ ...prev, isCustomModalOpen: true, elementToEdit: element }));
  };

  const closeCustomModal = () => {
    setModals((prev) => ({ ...prev, isCustomModalOpen: false, elementToEdit: null }));
  };

  const openPresetModal = () => {
    setModals((prev) => ({ ...prev, isPresetModalOpen: true }));
  };

  const closePresetModal = () => {
    setModals((prev) => ({ ...prev, isPresetModalOpen: false }));
  };

  const toggleQuickGuide = () => {
    setModals((prev) => ({ ...prev, showQuickGuide: !prev.showQuickGuide }));
  };

  const openCategorySheet = (category: ElementCategory | 'all') => {
    setModals((prev) => ({ ...prev, isBottomSheetOpen: true, bottomSheetCategory: category }));
  };

  const closeCategorySheet = () => {
    setModals((prev) => ({ ...prev, isBottomSheetOpen: false }));
  };

  const setBottomSheetCategory = (category: ElementCategory | 'all') => {
    setModals((prev) => ({ ...prev, bottomSheetCategory: category }));
  };

  const toggleMobileInspector = () => {
    setModals((prev) => ({ ...prev, showMobileInspector: !prev.showMobileInspector }));
  };

  const closeMobileInspector = () => {
    setModals((prev) => ({ ...prev, showMobileInspector: false }));
  };

  return [
    modals,
    {
      openCustomModal,
      closeCustomModal,
      openPresetModal,
      closePresetModal,
      toggleQuickGuide,
      openCategorySheet,
      closeCategorySheet,
      setBottomSheetCategory,
      toggleMobileInspector,
      closeMobileInspector,
    },
  ] as const;
}
