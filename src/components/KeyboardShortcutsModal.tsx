import { KEYBOARD_SHORTCUTS } from '../types';
import { formatShortcut } from '../hooks/useKeyboardShortcuts';
import type { Translations } from '../i18n/translations';
import { X, Keyboard } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: Translations;
}

export default function KeyboardShortcutsModal({ isOpen, onClose, t }: KeyboardShortcutsModalProps) {
  if (!isOpen) return null;

  const groupedShortcuts = {
    general: KEYBOARD_SHORTCUTS.filter(s => ['undo', 'redo', 'showShortcuts'].includes(s.action)),
    export: KEYBOARD_SHORTCUTS.filter(s => ['exportPng', 'exportSvg', 'addToBatch', 'savePreset'].includes(s.action)),
    templates: KEYBOARD_SHORTCUTS.filter(s => s.action.startsWith('template:')),
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal */}
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-scale-in">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
              <Keyboard size={20} className="text-indigo-600" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">{t.keyboardShortcuts}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="space-y-6 max-h-[60vh] overflow-y-auto">
          {/* General */}
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
              General
            </h3>
            <div className="space-y-1">
              {groupedShortcuts.general.map((shortcut) => (
                <div key={shortcut.action} className="flex items-center justify-between py-2">
                  <span className="text-sm text-gray-700">{shortcut.description}</span>
                  <kbd className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-mono font-semibold text-gray-600">
                    {formatShortcut(shortcut)}
                  </kbd>
                </div>
              ))}
            </div>
          </div>

          {/* Export */}
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Export & Save
            </h3>
            <div className="space-y-1">
              {groupedShortcuts.export.map((shortcut) => (
                <div key={shortcut.action} className="flex items-center justify-between py-2">
                  <span className="text-sm text-gray-700">{shortcut.description}</span>
                  <kbd className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-mono font-semibold text-gray-600">
                    {formatShortcut(shortcut)}
                  </kbd>
                </div>
              ))}
            </div>
          </div>

          {/* Templates */}
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Templates
            </h3>
            <div className="grid grid-cols-2 gap-1">
              {groupedShortcuts.templates.map((shortcut) => (
                <div key={shortcut.action} className="flex items-center justify-between py-1.5">
                  <span className="text-sm text-gray-700">
                    {shortcut.action.replace('template:', '').charAt(0).toUpperCase() + 
                     shortcut.action.replace('template:', '').slice(1)}
                  </span>
                  <kbd className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-mono font-semibold text-gray-600">
                    {formatShortcut(shortcut)}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 border-t border-gray-100 pt-4">
          <p className="text-center text-xs text-gray-400">
            Press <kbd className="rounded bg-gray-100 px-1.5 py-0.5 font-mono">Ctrl+/</kbd> to toggle this panel
          </p>
        </div>
      </div>
    </div>
  );
}
