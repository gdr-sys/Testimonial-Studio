import { useRef, useCallback, useState } from 'react';
import type { TestimonialData, TemplateName, FormatName, FontName, Language, AppState, SavedPreset, SavedCard } from '../types';
import { GOOGLE_FONTS, LANGUAGES, generateShareUrl } from '../types';
import type { Translations } from '../i18n/translations';
import StarRating from './StarRating';
import TemplateSelector from './TemplateSelector';
import FormatSelector from './FormatSelector';
import ImagePicker from './ImagePicker';
import PresetManager from './PresetManager';
import SavedCardsManager from './SavedCardsManager';
import {
  User,
  Briefcase,
  MessageSquareQuote,
  Palette,
  Globe,
  RotateCcw,
  LayoutTemplate,
  Ratio,
  Type,
  Download,
  Upload,
  Share2,
  Copy,
  Check,
  Code,
  ChevronDown,
  ChevronUp,
  Undo2,
  Redo2,
  Keyboard,
} from 'lucide-react';

interface EditorProps {
  state: AppState;
  t: Translations;
  presets: SavedPreset[];
  savedCards: SavedCard[];
  canUndo: boolean;
  canRedo: boolean;
  isExportingBatch: boolean;
  onTestimonialChange: (data: Partial<TestimonialData>) => void;
  onTemplateChange: (template: TemplateName) => void;
  onFormatChange: (format: FormatName) => void;
  onFontChange: (font: FontName) => void;
  onAccentColorChange: (color: string) => void;
  onLanguageChange: (lang: Language) => void;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  onSavePreset: (preset: SavedPreset) => void;
  onLoadPreset: (state: AppState) => void;
  onDeletePreset: (id: string) => void;
  onAddCard: (card: SavedCard) => void;
  onLoadCard: (state: AppState) => void;
  onDeleteCard: (id: string) => void;
  onClearAllCards: () => void;
  onExportAllCards: () => void;
  onShowShortcuts: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
}

function CollapsibleSection({
  title,
  icon: Icon,
  children,
  defaultOpen = true,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-gray-100 pb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between py-2 text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-gray-600"
      >
        <span className="flex items-center gap-2">
          <Icon size={14} />
          {title}
        </span>
        {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {isOpen && <div className="mt-2 animate-fade-in">{children}</div>}
    </div>
  );
}

export default function Editor({
  state,
  t,
  presets,
  savedCards,
  canUndo,
  canRedo,
  isExportingBatch,
  onTestimonialChange,
  onTemplateChange,
  onFormatChange,
  onFontChange,
  onAccentColorChange,
  onLanguageChange,
  onUndo,
  onRedo,
  onReset,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
  onAddCard,
  onLoadCard,
  onDeleteCard,
  onClearAllCards,
  onExportAllCards,
  onShowShortcuts,
  onExportJson,
  onImportJson,
}: EditorProps) {
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);

  const { testimonial, template, format, font, accentColor, language } = state;

  const handleJsonImportChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onImportJson(file);
        e.target.value = '';
      }
    },
    [onImportJson]
  );

  const handleCopyLink = useCallback(async () => {
    const url = generateShareUrl(state);
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [state]);

  const presetColors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6', '#06b6d4'];

  return (
    <div className="space-y-4">
      {/* ── Undo/Redo & Shortcuts ── */}
      <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          title={`${t.undo} (Ctrl+Z)`}
        >
          <Undo2 size={14} />
          {t.undo}
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          title={`${t.redo} (Ctrl+Y)`}
        >
          <Redo2 size={14} />
          {t.redo}
        </button>
        <div className="flex-1" />
        <button
          onClick={onShowShortcuts}
          className="flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-200"
          title={`${t.keyboardShortcuts} (Ctrl+/)`}
        >
          <Keyboard size={14} />
        </button>
      </div>

      {/* ── Language Selector ── */}
      <CollapsibleSection title={t.language} icon={Globe}>
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value as Language)}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
        >
          {LANGUAGES.map(({ code, flag, name }) => (
            <option key={code} value={code}>
              {flag} {name}
            </option>
          ))}
        </select>
      </CollapsibleSection>

      {/* ── Client Info ── */}
      <CollapsibleSection title={t.clientName} icon={User}>
        <div className="space-y-3">
          <input
            type="text"
            value={testimonial.clientName}
            onChange={(e) => onTestimonialChange({ clientName: e.target.value })}
            placeholder={t.clientNamePlaceholder}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
          />
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Briefcase size={12} />
            <span>{t.roleCompany}</span>
          </div>
          <input
            type="text"
            value={testimonial.role}
            onChange={(e) => onTestimonialChange({ role: e.target.value })}
            placeholder={t.roleCompanyPlaceholder}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </CollapsibleSection>

      {/* ── Review Text ── */}
      <CollapsibleSection title={t.reviewText} icon={MessageSquareQuote}>
        <textarea
          value={testimonial.reviewText}
          onChange={(e) => onTestimonialChange({ reviewText: e.target.value })}
          placeholder={t.reviewTextPlaceholder}
          rows={3}
          className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
        />
        <div className="mt-2">
          <span className="text-xs text-gray-400">{t.rating}</span>
          <div className="mt-1">
            <StarRating
              rating={testimonial.rating}
              onChange={(rating) => onTestimonialChange({ rating })}
              size={24}
              color={accentColor}
              interactive
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* ── Profile Image ── */}
      <CollapsibleSection title={t.profileImage} icon={User}>
        <ImagePicker
          imageUrl={testimonial.imageUrl}
          accentColor={accentColor}
          t={t}
          onChange={(url) => onTestimonialChange({ imageUrl: url })}
        />
      </CollapsibleSection>

      {/* ── Template Selector ── */}
      <CollapsibleSection title={t.chooseTemplate} icon={LayoutTemplate}>
        <TemplateSelector
          selected={template}
          onChange={onTemplateChange}
          t={t}
          accentColor={accentColor}
        />
      </CollapsibleSection>

      {/* ── Format Selector ── */}
      <CollapsibleSection title={t.chooseFormat} icon={Ratio}>
        <FormatSelector
          selected={format}
          onChange={onFormatChange}
          t={t}
          accentColor={accentColor}
        />
      </CollapsibleSection>

      {/* ── Font Selector ── */}
      <CollapsibleSection title={t.chooseFont} icon={Type}>
        <select
          value={font}
          onChange={(e) => onFontChange(e.target.value as FontName)}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
          style={{ fontFamily: font }}
        >
          {GOOGLE_FONTS.map((f) => (
            <option key={f} value={f} style={{ fontFamily: f }}>
              {f}
            </option>
          ))}
        </select>
      </CollapsibleSection>

      {/* ── Accent Color ── */}
      <CollapsibleSection title={t.accentColor} icon={Palette}>
        <div className="flex flex-wrap items-center gap-2">
          {presetColors.map((color) => (
            <button
              key={color}
              onClick={() => onAccentColorChange(color)}
              className={`h-7 w-7 rounded-full border-2 transition-all duration-150 hover:scale-110 ${
                accentColor === color ? 'border-gray-800 scale-110 ring-2 ring-offset-2' : 'border-gray-200'
              }`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
          <input
            type="color"
            value={accentColor}
            onChange={(e) => onAccentColorChange(e.target.value)}
            className="h-7 w-7 cursor-pointer appearance-none rounded-full border-2 border-dashed border-gray-300 bg-transparent [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-0"
          />
        </div>
      </CollapsibleSection>

      {/* ── Presets ── */}
      <PresetManager
        presets={presets}
        currentState={state}
        t={t}
        accentColor={accentColor}
        onSavePreset={onSavePreset}
        onLoadPreset={onLoadPreset}
        onDeletePreset={onDeletePreset}
      />

      {/* ── Saved Cards (Batch) ── */}
      <SavedCardsManager
        cards={savedCards}
        currentState={state}
        t={t}
        accentColor={accentColor}
        onAddCard={onAddCard}
        onLoadCard={onLoadCard}
        onDeleteCard={onDeleteCard}
        onClearAll={onClearAllCards}
        onExportAll={onExportAllCards}
        isExporting={isExportingBatch}
      />

      {/* ── Share & Export ── */}
      <CollapsibleSection title={t.share} icon={Share2} defaultOpen={false}>
        <div className="space-y-3">
          <p className="text-xs text-gray-500">{t.shareLinkDesc}</p>
          <button
            onClick={handleCopyLink}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
            {copied ? t.copied : t.copyLink}
          </button>
        </div>
      </CollapsibleSection>

      {/* ── Save/Load JSON ── */}
      <CollapsibleSection title={t.saveLoad} icon={Code} defaultOpen={false}>
        <div className="space-y-2">
          <button
            onClick={onExportJson}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <Download size={14} />
            {t.exportJson}
          </button>
          <input
            ref={jsonInputRef}
            type="file"
            accept=".json"
            onChange={handleJsonImportChange}
            className="hidden"
            id="json-import"
          />
          <label
            htmlFor="json-import"
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <Upload size={14} />
            {t.importJson}
          </label>
        </div>
      </CollapsibleSection>

      {/* ── Reset ── */}
      <button
        onClick={onReset}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
      >
        <RotateCcw size={14} />
        {t.resetAll}
      </button>
    </div>
  );
}
