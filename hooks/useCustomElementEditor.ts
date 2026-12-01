import { useState } from 'react';
import {
  ElementDefinition,
  ElementCategory,
  ElementState,
  ReactionEffect,
} from '../lib/sandspiel/types';
import { customElementStore } from '../lib/sandspiel/custom-element-store';

export interface ElementPropertiesForm {
  name: string;
  category: ElementCategory;
  state: ElementState;
  colorR: number;
  colorG: number;
  colorB: number;
  colorVariance: number;
  density: number;
  viscosity: number;
  flammability: number;
  burnTemp: number;
  defaultTemp: number;
  boilingPoint: number;
  boilProduct: string;
  freezingPoint: number;
  freezeProduct: string;
  electricalConductivity: number;
  corrosiveness: number;
  description: string;
}

export interface ReactionForm {
  rxReactantB: string;
  rxResultA: string;
  rxResultB: string;
  rxChance: number;
  rxHeatDelta: number;
  rxPressure: number;
  rxEffect: ReactionEffect;
}

function createInitialProps(elementToEdit: ElementDefinition | null): ElementPropertiesForm {
  return {
    name: elementToEdit?.name || 'Magma Jelly',
    category: elementToEdit?.category || 'liquid',
    state: elementToEdit?.state || 'liquid',
    colorR: elementToEdit?.color[0] ?? 250,
    colorG: elementToEdit?.color[1] ?? 80,
    colorB: elementToEdit?.color[2] ?? 120,
    colorVariance: elementToEdit?.colorVariance ?? 15,
    density: elementToEdit?.density ?? 1100,
    viscosity: elementToEdit?.viscosity ?? 3,
    flammability: elementToEdit ? Math.round(elementToEdit.flammability * 100) : 40,
    burnTemp: elementToEdit?.burnTemp ?? 300,
    defaultTemp: elementToEdit?.defaultTemp ?? 25,
    boilingPoint: elementToEdit?.boilingPoint ?? 180,
    boilProduct: elementToEdit?.boilProduct || 'fire',
    freezingPoint: elementToEdit?.freezingPoint ?? -10,
    freezeProduct: elementToEdit?.freezeProduct || 'wall',
    electricalConductivity: elementToEdit ? Math.round(elementToEdit.electricalConductivity * 100) : 50,
    corrosiveness: elementToEdit ? Math.round(elementToEdit.corrosiveness * 100) : 0,
    description:
      elementToEdit?.description ||
      'Custom synthesised laboratory compound with unique thermodynamic qualities.',
  };
}

const INITIAL_REACTION: ReactionForm = {
  rxReactantB: 'water',
  rxResultA: 'steam',
  rxResultB: 'wall',
  rxChance: 80,
  rxHeatDelta: 150,
  rxPressure: 4,
  rxEffect: 'explode',
};

export function useCustomElementEditor(
  elementToEdit: ElementDefinition | null,
  onSave: (saved: ElementDefinition) => void,
  onClose: () => void
) {
  const [activeTab, setActiveTab] = useState<'properties' | 'reactions'>('properties');
  const [propsForm, setPropsForm] = useState<ElementPropertiesForm>(() => createInitialProps(elementToEdit));
  const [rxForm, setRxForm] = useState<ReactionForm>(INITIAL_REACTION);

  const currentKey =
    elementToEdit?.key ||
    propsForm.name.toLowerCase().replace(/[^a-z0-9_]/g, '_') ||
    'custom_el';

  const updateProp = <K extends keyof ElementPropertiesForm>(key: K, value: ElementPropertiesForm[K]) => {
    setPropsForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateRx = <K extends keyof ReactionForm>(key: K, value: ReactionForm[K]) => {
    setRxForm((prev) => ({ ...prev, [key]: value }));
  };

  const saveElement = () => {
    if (!propsForm.name.trim()) return;
    const payload: Omit<ElementDefinition, 'id' | 'isCustom'> = {
      key: currentKey,
      name: propsForm.name.trim(),
      category: propsForm.category,
      state: propsForm.state,
      color: [propsForm.colorR, propsForm.colorG, propsForm.colorB],
      colorVariance: propsForm.colorVariance,
      density: propsForm.density,
      viscosity: propsForm.viscosity,
      flammability: propsForm.flammability / 100,
      burnTemp: propsForm.burnTemp,
      defaultTemp: propsForm.defaultTemp,
      heatConductivity: 0.5,
      corrosiveness: propsForm.corrosiveness / 100,
      corrosionResistance: 0.5,
      electricalConductivity: propsForm.electricalConductivity / 100,
      boilingPoint: propsForm.boilingPoint,
      boilProduct: propsForm.boilProduct || null,
      freezingPoint: propsForm.freezingPoint,
      freezeProduct: propsForm.freezeProduct || null,
      life: 0,
      description: propsForm.description.trim(),
    };

    let saved: ElementDefinition;
    if (elementToEdit && elementToEdit.isCustom) {
      customElementStore.updateCustomElement(elementToEdit.id, payload);
      saved = { ...elementToEdit, ...payload };
    } else {
      saved = customElementStore.createCustomElement(payload);
    }
    onSave(saved);
    onClose();
  };

  const deleteElement = () => {
    if (elementToEdit && elementToEdit.isCustom) {
      customElementStore.deleteCustomElement(elementToEdit.id);
      onClose();
    }
  };

  const addReaction = () => {
    customElementStore.addCustomReaction({
      reactantA: currentKey,
      reactantB: rxForm.rxReactantB,
      resultA: rxForm.rxResultA || null,
      resultB: rxForm.rxResultB || null,
      chance: rxForm.rxChance / 100,
      heatDelta: rxForm.rxHeatDelta,
      pressureDelta: rxForm.rxPressure,
      effect: rxForm.rxEffect,
      description: `${propsForm.name} reacts with ${rxForm.rxReactantB}`,
    });
  };

  const reactions = customElementStore
    .getAllReactions()
    .filter((r) => r.reactantA === currentKey || r.reactantB === currentKey);

  return [
    {
      activeTab,
      propsForm,
      rxForm,
      currentKey,
      reactions,
    },
    {
      setActiveTab,
      updateProp,
      updateRx,
      saveElement,
      deleteElement,
      addReaction,
    },
  ] as const;
}
