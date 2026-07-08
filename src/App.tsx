import { useCallback, useRef, useState, useEffect } from 'react';
import { toPng, toSvg } from 'html-to-image';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import {
  Download,
  Sparkles,
  PanelLeftOpen,
  PanelLeftClose,
  Eye,
  Settings,
  FileImage,
  FileCode,
  FolderArchive,
  Share2,
  ChevronDown,
} from 'lucide-react';
import type { TestimonialData, TemplateName, FormatName, FontName, Language, AppState, SavedPreset, SavedCard } from './types';
import { defaultState, decodeStateFromURL, GOOGLE_FONTS } from './types';
import { t } from './i18n/translations';
import { useHistory } from './hooks/useHistory';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { shareNative } from './utils/export';
import Editor from './components/Editor';
import Preview from './components/Preview';
import KeyboardShortcutsModal from './components/KeyboardShortcutsModal';

// Load Google Fonts dynamically
function loadGoogleFonts() {
  const link = document.createElement('link');
  link.href = `https://fonts.googleapis.com/css2?${GOOGLE_FONTS.map(f => `family=${f.replace(/ /g, '+')}:wght@300;400;500;600;700`).join('&')}&display=swap`;
  link.rel = 'stylesheet';
  document.head.appendChild(link);
}

// Get initial state from URL or localStorage
function getInitialState(): AppState {
  const params = new URLSearchParams(window.location.search);
  if (params.has('name') || params.has('template')) {
    return decodeStateFromURL(params, defaultState);
  }
  try {
    const stored = localStorage.getItem('testimonial-studio-state');
    if (stored) {
      return { ...defaultState, ...JSON.parse(stored) };
    }
  } catch {
    // ignore
  }
  return defaultState;
}

export default function App() {
  // State with history for undo/redo
  const { state, setState, undo, redo, canUndo, canRedo } = useHistory<AppState>(getInitialState());
  
  // Presets and saved cards
  const [presets, setPresets] = useLocalStorage<SavedPreset[]>('testimonial-studio-presets', []);
  const [savedCards, setSavedCards] = useLocalStorage<SavedCard[]>('testimonial-studio-cards', []);
  
  // UI state
  const [downloading, setDownloading] = useState(false);
  const [isExportingBatch, setIsExportingBatch] = useState(false);
  const [mobileTab, setMobileTab] = useState<'preview' | 'editor'>('preview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  
  const previewRef = useRef<HTMLDivElement>(null);

  const tr = t(state.language);

  // Save state to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem('testimonial-studio-state', JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Load fonts on mount
  useEffect(() => {
    loadGoogleFonts();
  }, []);

  // ── State updaters ──
  const updateTestimonial = useCallback(
    (partial: Partial<TestimonialData>) =>
      setState((prev) => ({
        ...prev,
        testimonial: { ...prev.testimonial, ...partial },
      })),
    [setState]
  );

  const updateTemplate = useCallback(
    (template: TemplateName) => setState((prev) => ({ ...prev, template })),
    [setState]
  );

  const updateFormat = useCallback(
    (format: FormatName) => setState((prev) => ({ ...prev, format })),
    [setState]
  );

  const updateFont = useCallback(
    (font: FontName) => setState((prev) => ({ ...prev, font })),
    [setState]
  );

  const updateAccentColor = useCallback(
    (accentColor: string) => setState((prev) => ({ ...prev, accentColor })),
    [setState]
  );

  const updateLanguage = useCallback(
    (language: Language) => setState((prev) => ({ ...prev, language })),
    [setState]
  );

  const resetState = useCallback(() => {
    setState(defaultState);
    localStorage.removeItem('testimonial-studio-state');
  }, [setState]);

  // ── Preset handlers ──
  const handleSavePreset = useCallback((preset: SavedPreset) => {
    setPresets((prev) => [...prev, preset]);
  }, [setPresets]);

  const handleLoadPreset = useCallback((presetState: AppState) => {
    setState(presetState);
  }, [setState]);

  const handleDeletePreset = useCallback((id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
  }, [setPresets]);

  // ── Card handlers ──
  const handleAddCard = useCallback((card: SavedCard) => {
    setSavedCards((prev) => [...prev, card]);
  }, [setSavedCards]);

  const handleLoadCard = useCallback((cardState: AppState) => {
    setState(cardState);
  }, [setState]);

  const handleDeleteCard = useCallback((id: string) => {
    setSavedCards((prev) => prev.filter((c) => c.id !== id));
  }, [setSavedCards]);

  const handleClearAllCards = useCallback(() => {
    setSavedCards([]);
  }, [setSavedCards]);

  // ── Download PNG ──
  const handleDownloadPng = useCallback(async () => {
    if (!previewRef.current || downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(previewRef.current, {
        pixelRatio: 3,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = `testimonial-${state.template}-${state.format}-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setDownloading(false);
      setShowExportMenu(false);
    }
  }, [downloading, state.template, state.format]);

  // ── Download SVG ──
  const handleDownloadSvg = useCallback(async () => {
    if (!previewRef.current || downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await toSvg(previewRef.current, {
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = `testimonial-${state.template}-${state.format}-${Date.now()}.svg`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('SVG export failed:', err);
    } finally {
      setDownloading(false);
      setShowExportMenu(false);
    }
  }, [downloading, state.template, state.format]);

  // ── Export All Saved Cards ──
  const handleExportAllCards = useCallback(async () => {
    if (savedCards.length === 0 || isExportingBatch) return;
    setIsExportingBatch(true);

    const zip = new JSZip();
    const folder = zip.folder('testimonials');

    if (!folder) {
      setIsExportingBatch(false);
      return;
    }

    try {
      // We need to render each card - for now export current state for each card
      // In a full implementation, you'd render each card state
      for (let i = 0; i < savedCards.length; i++) {
        const card = savedCards[i];
        // Store current state
        const currentState = state;
        
        // Set card state temporarily
        setState(card.state);
        
        // Wait for render
        await new Promise(resolve => setTimeout(resolve, 100));
        
        if (previewRef.current) {
          const dataUrl = await toPng(previewRef.current, {
            pixelRatio: 3,
            cacheBust: true,
          });
          const response = await fetch(dataUrl);
          const blob = await response.blob();
          const safeName = card.state.testimonial.clientName.replace(/[^a-z0-9]/gi, '_');
          folder.file(`${i + 1}-${safeName}-${card.state.template}.png`, blob);
        }
        
        // Restore state
        setState(currentState);
      }

      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `testimonials-batch-${Date.now()}.zip`);
    } catch (err) {
      console.error('Batch export failed:', err);
    } finally {
      setIsExportingBatch(false);
    }
  }, [savedCards, isExportingBatch, state, setState]);

  // ── JSON Export ──
  const handleExportJson = useCallback(() => {
    const json = JSON.stringify(state, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    saveAs(blob, `testimonial-config-${Date.now()}.json`);
  }, [state]);

  // ── JSON Import ──
  const handleImportJson = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        setState({ ...defaultState, ...imported });
      } catch (err) {
        console.error('Import failed:', err);
        alert('Failed to import JSON file');
      }
    };
    reader.readAsText(file);
  }, [setState]);

  // ── Native Share ──
  const handleShare = useCallback(async () => {
    if (!previewRef.current) return;
    const success = await shareNative(previewRef.current, tr.appTitle);
    if (!success && navigator.share) {
      try {
        await navigator.share({
          title: tr.appTitle,
          text: `${state.testimonial.clientName}: "${state.testimonial.reviewText.slice(0, 100)}..."`,
          url: window.location.href,
        });
      } catch {
        // User cancelled
      }
    }
  }, [state.testimonial, tr.appTitle]);

  // ── Keyboard shortcuts handler ──
  const handleShortcutAction = useCallback((action: string) => {
    switch (action) {
      case 'undo':
        undo();
        break;
      case 'redo':
        redo();
        break;
      case 'exportPng':
        handleDownloadPng();
        break;
      case 'exportSvg':
        handleDownloadSvg();
        break;
      case 'savePreset':
        // Open presets section - would need ref to editor
        const presetName = prompt(tr.presetNamePlaceholder);
        if (presetName) {
          handleSavePreset({
            id: `${Date.now()}`,
            name: presetName,
            createdAt: Date.now(),
            state: { ...state },
          });
        }
        break;
      case 'addToBatch':
        handleAddCard({
          id: `${Date.now()}`,
          name: `${state.testimonial.clientName} - ${state.template}`,
          createdAt: Date.now(),
          state: { ...state },
        });
        break;
      case 'showShortcuts':
        setShowShortcutsModal((v) => !v);
        break;
      default:
        if (action.startsWith('template:')) {
          const template = action.replace('template:', '') as TemplateName;
          updateTemplate(template);
        }
        break;
    }
  }, [undo, redo, handleDownloadPng, handleDownloadSvg, handleSavePreset, handleAddCard, state, updateTemplate, tr.presetNamePlaceholder]);

  // Register keyboard shortcuts
  useKeyboardShortcuts(handleShortcutAction, true);

  // Background based on template
  const getPreviewBackground = () => {
    switch (state.template) {
      case 'dark':
      case 'modern':
      case 'neon':
        return 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)';
      case 'glass':
        return `linear-gradient(135deg, ${state.accentColor}22 0%, ${state.accentColor}11 50%, #f8fafc 100%)`;
      default:
        return 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #f1f5f9 100%)';
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-gray-50" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        isOpen={showShortcutsModal}
        onClose={() => setShowShortcutsModal(false)}
        t={tr}
      />

      {/* ═══ HEADER ═══ */}
      <header className="relative z-20 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 shadow-sm lg:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="hidden rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 lg:flex"
          >
            {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-300"
              style={{ backgroundColor: state.accentColor }}
            >
              <Sparkles size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-gray-900 lg:text-base">{tr.appTitle}</h1>
              <p className="hidden text-[11px] text-gray-400 lg:block">{tr.appSubtitle}</p>
            </div>
          </div>
        </div>

        {/* Export buttons */}
        <div className="flex items-center gap-2">
          {/* Native Share (mobile) */}
          {'share' in navigator && (
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 lg:hidden"
            >
              <Share2 size={16} />
            </button>
          )}

          {/* Export Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              disabled={downloading}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:shadow-xl hover:brightness-110 active:scale-95 disabled:opacity-60"
              style={{ backgroundColor: state.accentColor }}
            >
              <Download size={16} className={downloading ? 'animate-bounce' : ''} />
              <span className="hidden sm:inline">
                {downloading ? tr.downloading : tr.exportOptions}
              </span>
              <ChevronDown size={14} className="hidden sm:block" />
            </button>

            {showExportMenu && !downloading && (
              <div className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl animate-scale-in">
                <button
                  onClick={handleDownloadPng}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
                >
                  <FileImage size={16} className="text-gray-400" />
                  {tr.downloadPng}
                  <span className="ml-auto text-xs text-gray-400">3x</span>
                </button>
                <button
                  onClick={handleDownloadSvg}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
                >
                  <FileCode size={16} className="text-gray-400" />
                  {tr.downloadSvg}
                  <span className="ml-auto text-xs text-gray-400">Vector</span>
                </button>
                {savedCards.length > 0 && (
                  <>
                    <div className="border-t border-gray-100" />
                    <button
                      onClick={handleExportAllCards}
                      disabled={isExportingBatch}
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                      <FolderArchive size={16} className="text-gray-400" />
                      {tr.exportAllCards}
                      <span className="ml-auto text-xs text-gray-400">{savedCards.length}</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Click outside to close export menu */}
      {showExportMenu && (
        <div className="fixed inset-0 z-10" onClick={() => setShowExportMenu(false)} />
      )}

      {/* ═══ MOBILE TAB BAR ═══ */}
      <div className="flex border-b border-gray-200 bg-white lg:hidden">
        <button
          onClick={() => setMobileTab('preview')}
          className={`flex flex-1 items-center justify-center gap-2 py-3 text-sm font-medium transition ${
            mobileTab === 'preview' ? 'border-b-2 text-gray-900' : 'text-gray-400'
          }`}
          style={mobileTab === 'preview' ? { borderColor: state.accentColor, color: state.accentColor } : undefined}
        >
          <Eye size={16} />
          {tr.livePreview}
        </button>
        <button
          onClick={() => setMobileTab('editor')}
          className={`flex flex-1 items-center justify-center gap-2 py-3 text-sm font-medium transition ${
            mobileTab === 'editor' ? 'border-b-2 text-gray-900' : 'text-gray-400'
          }`}
          style={mobileTab === 'editor' ? { borderColor: state.accentColor, color: state.accentColor } : undefined}
        >
          <Settings size={16} />
          {tr.editor}
        </button>
      </div>

      {/* ═══ MAIN CONTENT ═══ */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── SIDEBAR (Desktop) ── */}
        <aside
          className={`hidden flex-shrink-0 overflow-y-auto border-r border-gray-200 bg-white transition-all duration-300 lg:block ${
            sidebarOpen ? 'w-[380px]' : 'w-0 border-0'
          }`}
        >
          <div className={`p-5 ${sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
            <Editor
              state={state}
              t={tr}
              presets={presets}
              savedCards={savedCards}
              canUndo={canUndo}
              canRedo={canRedo}
              isExportingBatch={isExportingBatch}
              onTestimonialChange={updateTestimonial}
              onTemplateChange={updateTemplate}
              onFormatChange={updateFormat}
              onFontChange={updateFont}
              onAccentColorChange={updateAccentColor}
              onLanguageChange={updateLanguage}
              onUndo={undo}
              onRedo={redo}
              onReset={resetState}
              onSavePreset={handleSavePreset}
              onLoadPreset={handleLoadPreset}
              onDeletePreset={handleDeletePreset}
              onAddCard={handleAddCard}
              onLoadCard={handleLoadCard}
              onDeleteCard={handleDeleteCard}
              onClearAllCards={handleClearAllCards}
              onExportAllCards={handleExportAllCards}
              onShowShortcuts={() => setShowShortcutsModal(true)}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
            />
          </div>
        </aside>

        {/* ── MOBILE EDITOR ── */}
        <div className={`flex-1 overflow-y-auto bg-white p-4 lg:hidden ${mobileTab === 'editor' ? '' : 'hidden'}`}>
          <Editor
            state={state}
            t={tr}
            presets={presets}
            savedCards={savedCards}
            canUndo={canUndo}
            canRedo={canRedo}
            isExportingBatch={isExportingBatch}
            onTestimonialChange={updateTestimonial}
            onTemplateChange={updateTemplate}
            onFormatChange={updateFormat}
            onFontChange={updateFont}
            onAccentColorChange={updateAccentColor}
            onLanguageChange={updateLanguage}
            onUndo={undo}
            onRedo={redo}
            onReset={resetState}
            onSavePreset={handleSavePreset}
            onLoadPreset={handleLoadPreset}
            onDeletePreset={handleDeletePreset}
            onAddCard={handleAddCard}
            onLoadCard={handleLoadCard}
            onDeleteCard={handleDeleteCard}
            onClearAllCards={handleClearAllCards}
            onExportAllCards={handleExportAllCards}
            onShowShortcuts={() => setShowShortcutsModal(true)}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
          />
        </div>

        {/* ── PREVIEW AREA ── */}
        <main
          className={`flex-1 overflow-auto lg:block ${mobileTab === 'preview' ? '' : 'hidden'}`}
          style={{ background: getPreviewBackground() }}
        >
          <div className="flex min-h-full items-center justify-center p-6 lg:p-12">
            <div className="transition-all duration-300">
              <Preview
                ref={previewRef}
                testimonial={state.testimonial}
                template={state.template}
                format={state.format}
                font={state.font}
                accentColor={state.accentColor}
                t={tr}
                animated={state.animationEnabled}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
