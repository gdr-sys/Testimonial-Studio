import { useState } from 'react';
import type { SavedCard, AppState } from '../types';
import { generateId } from '../types';
import type { Translations } from '../i18n/translations';
import { Layers, Plus, Trash2, ChevronDown, ChevronUp, Download, Check, X } from 'lucide-react';

interface SavedCardsManagerProps {
  cards: SavedCard[];
  currentState: AppState;
  t: Translations;
  accentColor: string;
  onAddCard: (card: SavedCard) => void;
  onLoadCard: (state: AppState) => void;
  onDeleteCard: (id: string) => void;
  onClearAll: () => void;
  onExportAll: () => void;
  isExporting?: boolean;
}

export default function SavedCardsManager({
  cards,
  currentState,
  t,
  accentColor,
  onAddCard,
  onLoadCard,
  onDeleteCard,
  onClearAll,
  onExportAll,
  isExporting = false,
}: SavedCardsManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const handleAddCard = () => {
    const card: SavedCard = {
      id: generateId(),
      name: `${currentState.testimonial.clientName} - ${currentState.template}`,
      createdAt: Date.now(),
      state: { ...currentState },
    };
    
    onAddCard(card);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div className="border-b border-gray-100 pb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between py-2 text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-gray-600"
      >
        <span className="flex items-center gap-2">
          <Layers size={14} />
          {t.savedCards}
          {cards.length > 0 && (
            <span
              className="rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white"
              style={{ backgroundColor: accentColor }}
            >
              {cards.length}
            </span>
          )}
        </span>
        {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {isOpen && (
        <div className="mt-2 space-y-3 animate-fade-in">
          {/* Add Current Card */}
          <button
            onClick={handleAddCard}
            disabled={justAdded}
            className={`flex w-full items-center justify-center gap-2 rounded-lg border-2 py-2.5 text-sm font-medium transition ${
              justAdded
                ? 'border-green-300 bg-green-50 text-green-600'
                : 'border-dashed border-gray-200 text-gray-500 hover:border-indigo-300 hover:text-indigo-600'
            }`}
          >
            {justAdded ? (
              <>
                <Check size={16} />
                {t.cardAdded}
              </>
            ) : (
              <>
                <Plus size={16} />
                {t.addToCards}
              </>
            )}
          </button>

          {/* Card List */}
          {cards.length === 0 ? (
            <p className="text-center text-xs text-gray-400 py-4">{t.noCards}</p>
          ) : (
            <>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {cards.map((card) => (
                  <div
                    key={card.id}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-2"
                  >
                    <div
                      className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-[10px] font-bold"
                      style={{ backgroundColor: card.state.accentColor }}
                    >
                      {card.state.template.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-700 truncate">
                        {card.state.testimonial.clientName}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {card.state.template} • {card.state.format}
                      </p>
                    </div>
                    <button
                      onClick={() => onLoadCard(card.state)}
                      className="rounded-md bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200 transition"
                      title={t.loadPreset}
                    >
                      <Download size={12} />
                    </button>
                    <button
                      onClick={() => onDeleteCard(card.id)}
                      className="rounded-md bg-red-50 p-1.5 text-red-500 hover:bg-red-100 transition"
                      title={t.deletePreset}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={onExportAll}
                  disabled={isExporting}
                  className="flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium text-white transition disabled:opacity-50"
                  style={{ backgroundColor: accentColor }}
                >
                  <Download size={14} className={isExporting ? 'animate-bounce' : ''} />
                  {isExporting ? t.exporting : t.exportAllCards}
                </button>
                
                {!showConfirmClear ? (
                  <button
                    onClick={() => setShowConfirmClear(true)}
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                ) : (
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        onClearAll();
                        setShowConfirmClear(false);
                      }}
                      className="rounded-lg bg-red-500 px-2 py-2 text-white hover:bg-red-600 transition"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      onClick={() => setShowConfirmClear(false)}
                      className="rounded-lg bg-gray-200 px-2 py-2 text-gray-600 hover:bg-gray-300 transition"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
