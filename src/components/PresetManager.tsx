import { useState } from 'react';
import type { SavedPreset, AppState } from '../types';
import { generateId } from '../types';
import type { Translations } from '../i18n/translations';
import { Bookmark, Plus, Trash2, ChevronDown, ChevronUp, Download } from 'lucide-react';

interface PresetManagerProps {
  presets: SavedPreset[];
  currentState: AppState;
  t: Translations;
  accentColor: string;
  onSavePreset: (preset: SavedPreset) => void;
  onLoadPreset: (state: AppState) => void;
  onDeletePreset: (id: string) => void;
}

export default function PresetManager({
  presets,
  currentState,
  t,
  accentColor,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
}: PresetManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [presetName, setPresetName] = useState('');

  const handleSave = () => {
    if (!presetName.trim()) return;
    
    const preset: SavedPreset = {
      id: generateId(),
      name: presetName.trim(),
      createdAt: Date.now(),
      state: { ...currentState },
    };
    
    onSavePreset(preset);
    setPresetName('');
    setShowSaveForm(false);
  };

  return (
    <div className="border-b border-gray-100 pb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between py-2 text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-gray-600"
      >
        <span className="flex items-center gap-2">
          <Bookmark size={14} />
          {t.presets}
        </span>
        {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {isOpen && (
        <div className="mt-2 space-y-3 animate-fade-in">
          {/* Save New Preset */}
          {!showSaveForm ? (
            <button
              onClick={() => setShowSaveForm(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-200 py-2.5 text-sm text-gray-500 transition hover:border-indigo-300 hover:text-indigo-600"
            >
              <Plus size={16} />
              {t.saveAsPreset}
            </button>
          ) : (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 space-y-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder={t.presetNamePlaceholder}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  disabled={!presetName.trim()}
                  className="flex-1 rounded-lg py-2 text-sm font-medium text-white transition disabled:opacity-50"
                  style={{ backgroundColor: accentColor }}
                >
                  {t.saveAsPreset}
                </button>
                <button
                  onClick={() => {
                    setShowSaveForm(false);
                    setPresetName('');
                  }}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
                >
                  {t.close}
                </button>
              </div>
            </div>
          )}

          {/* Preset List */}
          {presets.length === 0 ? (
            <p className="text-center text-xs text-gray-400 py-4">{t.noPresets}</p>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-500">{t.savedPresets}</p>
              {presets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-2"
                >
                  <div
                    className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: preset.state.accentColor }}
                  >
                    {preset.state.template[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{preset.name}</p>
                    <p className="text-[10px] text-gray-400">
                      {preset.state.template} • {preset.state.font}
                    </p>
                  </div>
                  <button
                    onClick={() => onLoadPreset(preset.state)}
                    className="rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-200 transition"
                  >
                    <Download size={12} />
                  </button>
                  <button
                    onClick={() => onDeletePreset(preset.id)}
                    className="rounded-md bg-red-50 p-1 text-red-500 hover:bg-red-100 transition"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
