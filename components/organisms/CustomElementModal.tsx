import React from 'react';
import { X, Sliders, Beaker, Trash2, Check } from 'lucide-react';
import { ElementDefinition } from '../../lib/sandspiel/types';
import { customElementStore } from '../../lib/sandspiel/custom-element-store';
import { Button } from '../atoms/Button';
import { ColorSwatch } from '../atoms/ColorSwatch';
import { ElementPropertiesTab } from './custom-element/ElementPropertiesTab';
import { ElementReactionsTab } from './custom-element/ElementReactionsTab';
import { useCustomElementEditor } from '../../hooks/useCustomElementEditor';

export interface CustomElementModalProps {
  isOpen: boolean;
  elementToEdit?: ElementDefinition | null;
  allElements: ElementDefinition[];
  onClose: () => void;
  onSave: (element: ElementDefinition) => void;
}

export const CustomElementModal: React.FC<CustomElementModalProps> = ({
  isOpen,
  elementToEdit,
  allElements,
  onClose,
  onSave,
}) => {
  const [editorState, editorActions] = useCustomElementEditor(elementToEdit || null, onSave, onClose);
  const { activeTab, propsForm, rxForm, reactions } = editorState;
  const { setActiveTab, updateProp, updateRx, saveElement, deleteElement, addReaction } = editorActions;

  if (!isOpen) return null;

  return (
    <div
      id="custom-element-modal-backdrop"
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="custom-element-modal-content"
        role="document"
        className="bg-[#12151f] border border-[#272d40] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#23293c] bg-[#171b28]">
          <div className="flex items-center gap-2.5">
            <ColorSwatch color={[propsForm.colorR, propsForm.colorG, propsForm.colorB]} size="lg" />
            <div>
              <h2 className="text-sm font-semibold font-mono text-[#e4e7f5] flex items-center gap-2">
                {elementToEdit ? `Edit: ${elementToEdit.name}` : 'Element Property Synthesizer'}
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                  Custom
                </span>
              </h2>
              <p className="text-[11px] font-mono text-[#767e9c]">
                Configure physical states, thermal phase transitions & reaction rules
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[#7c85a4] hover:text-[#e4e7f5] hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex border-b border-[#23293c] px-5 bg-[#141824]">
          <button
            id="tab-properties"
            type="button"
            onClick={() => setActiveTab('properties')}
            className={`flex items-center gap-1.5 py-2.5 px-3 border-b-2 font-mono text-xs transition-colors ${
              activeTab === 'properties'
                ? 'border-blue-500 text-blue-400 font-semibold'
                : 'border-transparent text-[#7c85a4] hover:text-[#d8dceb]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Physical Properties
          </button>
          <button
            id="tab-reactions"
            type="button"
            onClick={() => setActiveTab('reactions')}
            className={`flex items-center gap-1.5 py-2.5 px-3 border-b-2 font-mono text-xs transition-colors ${
              activeTab === 'reactions'
                ? 'border-blue-500 text-blue-400 font-semibold'
                : 'border-transparent text-[#7c85a4] hover:text-[#d8dceb]'
            }`}
          >
            <Beaker className="w-3.5 h-3.5" />
            Chemical Reactions ({reactions.length})
          </button>
        </div>

        <div className="p-5 max-h-[65vh] overflow-y-auto">
          {activeTab === 'properties' ? (
            <ElementPropertiesTab
              name={propsForm.name}
              setName={(v) => updateProp('name', v)}
              state={propsForm.state}
              setState={(v) => updateProp('state', v)}
              setCategory={(v) => updateProp('category', v)}
              colorR={propsForm.colorR}
              setColorR={(v) => updateProp('colorR', v)}
              colorG={propsForm.colorG}
              setColorG={(v) => updateProp('colorG', v)}
              colorB={propsForm.colorB}
              setColorB={(v) => updateProp('colorB', v)}
              colorVariance={propsForm.colorVariance}
              setColorVariance={(v) => updateProp('colorVariance', v)}
              density={propsForm.density}
              setDensity={(v) => updateProp('density', v)}
              viscosity={propsForm.viscosity}
              setViscosity={(v) => updateProp('viscosity', v)}
              flammability={propsForm.flammability}
              setFlammability={(v) => updateProp('flammability', v)}
              burnTemp={propsForm.burnTemp}
              setBurnTemp={(v) => updateProp('burnTemp', v)}
              electricalConductivity={propsForm.electricalConductivity}
              setElectricalConductivity={(v) => updateProp('electricalConductivity', v)}
              corrosiveness={propsForm.corrosiveness}
              setCorrosiveness={(v) => updateProp('corrosiveness', v)}
              boilingPoint={propsForm.boilingPoint}
              setBoilingPoint={(v) => updateProp('boilingPoint', v)}
              boilProduct={propsForm.boilProduct}
              setBoilProduct={(v) => updateProp('boilProduct', v)}
              freezingPoint={propsForm.freezingPoint}
              setFreezingPoint={(v) => updateProp('freezingPoint', v)}
              freezeProduct={propsForm.freezeProduct}
              setFreezeProduct={(v) => updateProp('freezeProduct', v)}
              description={propsForm.description}
              setDescription={(v) => updateProp('description', v)}
              allElements={allElements}
            />
          ) : (
            <ElementReactionsTab
              name={propsForm.name}
              allElements={allElements}
              rxReactantB={rxForm.rxReactantB}
              setRxReactantB={(v) => updateRx('rxReactantB', v)}
              rxResultA={rxForm.rxResultA}
              setRxResultA={(v) => updateRx('rxResultA', v)}
              rxResultB={rxForm.rxResultB}
              setRxResultB={(v) => updateRx('rxResultB', v)}
              rxEffect={rxForm.rxEffect}
              setRxEffect={(v) => updateRx('rxEffect', v)}
              rxChance={rxForm.rxChance}
              setRxChance={(v) => updateRx('rxChance', v)}
              rxHeatDelta={rxForm.rxHeatDelta}
              setRxHeatDelta={(v) => updateRx('rxHeatDelta', v)}
              rxPressure={rxForm.rxPressure}
              setRxPressure={(v) => updateRx('rxPressure', v)}
              onAddReaction={addReaction}
              currentReactions={reactions}
              onDeleteReaction={(id) => customElementStore.deleteCustomReaction(id)}
            />
          )}
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-[#23293c] bg-[#171b28]">
          {elementToEdit && elementToEdit.isCustom ? (
            <Button size="sm" variant="danger" onClick={deleteElement}>
              <Trash2 className="w-3.5 h-3.5" />
              Delete Element
            </Button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button id="save-custom-element-btn" size="sm" variant="primary" onClick={saveElement}>
              <Check className="w-3.5 h-3.5" />
              {elementToEdit ? 'Save Changes' : 'Create Element'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
