// ── Testimonial Data ──
export interface TestimonialData {
  clientName: string;
  role: string;
  reviewText: string;
  rating: number;
  imageUrl: string;
}

// ── Template Types ──
export type TemplateName = 
  | 'minimal' 
  | 'dark' 
  | 'social' 
  | 'gradient' 
  | 'elegant' 
  | 'modern' 
  | 'glass' 
  | 'neon';

export const ALL_TEMPLATES: TemplateName[] = [
  'minimal', 'dark', 'social', 'gradient', 'elegant', 'modern', 'glass', 'neon'
];

// ── Format Types ──
export type FormatName = 'auto' | 'square' | 'portrait' | 'story' | 'landscape' | 'wide';

export interface FormatDimensions {
  width: number;
  height: number;
}

export const FORMAT_DIMENSIONS: Record<FormatName, FormatDimensions | null> = {
  auto: null,
  square: { width: 400, height: 400 },
  portrait: { width: 400, height: 500 },
  story: { width: 360, height: 640 },
  landscape: { width: 560, height: 315 },
  wide: { width: 600, height: 300 },
};

// ── Google Fonts ──
export type FontName = 
  | 'Inter'
  | 'Roboto'
  | 'Open Sans'
  | 'Lato'
  | 'Montserrat'
  | 'Poppins'
  | 'Raleway'
  | 'Playfair Display'
  | 'Merriweather'
  | 'Lora'
  | 'Nunito'
  | 'Quicksand'
  | 'Rubik'
  | 'Work Sans'
  | 'DM Sans'
  | 'Space Grotesk'
  | 'Outfit'
  | 'Plus Jakarta Sans';

export const GOOGLE_FONTS: FontName[] = [
  'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins',
  'Raleway', 'Playfair Display', 'Merriweather', 'Lora', 'Nunito',
  'Quicksand', 'Rubik', 'Work Sans', 'DM Sans', 'Space Grotesk',
  'Outfit', 'Plus Jakarta Sans',
];

// ── Language ──
export type Language = 'it' | 'en' | 'es' | 'fr' | 'de' | 'pt' | 'ja' | 'zh';

export const LANGUAGES: { code: Language; flag: string; name: string }[] = [
  { code: 'it', flag: '🇮🇹', name: 'Italiano' },
  { code: 'en', flag: '🇬🇧', name: 'English' },
  { code: 'es', flag: '🇪🇸', name: 'Español' },
  { code: 'fr', flag: '🇫🇷', name: 'Français' },
  { code: 'de', flag: '🇩🇪', name: 'Deutsch' },
  { code: 'pt', flag: '🇧🇷', name: 'Português' },
  { code: 'ja', flag: '🇯🇵', name: '日本語' },
  { code: 'zh', flag: '🇨🇳', name: '中文' },
];

// ── App State ──
export interface AppState {
  testimonial: TestimonialData;
  template: TemplateName;
  format: FormatName;
  font: FontName;
  accentColor: string;
  language: Language;
  animationEnabled: boolean;
}

// ── Saved Preset (Custom Template) ──
export interface SavedPreset {
  id: string;
  name: string;
  createdAt: number;
  state: AppState;
}

// ── Saved Card (for batch export) ──
export interface SavedCard {
  id: string;
  name: string;
  createdAt: number;
  state: AppState;
}

// ── Default state ──
export const defaultState: AppState = {
  testimonial: {
    clientName: 'Maria Rossi',
    role: 'CEO, TechStart',
    reviewText:
      'Un servizio eccezionale! Il team ha superato ogni mia aspettativa con professionalità e creatività.',
    rating: 5,
    imageUrl: '',
  },
  template: 'minimal',
  format: 'auto',
  font: 'Inter',
  accentColor: '#6366f1',
  language: 'it',
  animationEnabled: false,
};

// ── URL API Helpers ──
export function encodeStateToURL(state: AppState): string {
  const params = new URLSearchParams();
  params.set('name', state.testimonial.clientName);
  params.set('role', state.testimonial.role);
  params.set('text', state.testimonial.reviewText);
  params.set('rating', state.testimonial.rating.toString());
  if (state.testimonial.imageUrl && !state.testimonial.imageUrl.startsWith('data:')) {
    params.set('image', state.testimonial.imageUrl);
  }
  params.set('template', state.template);
  params.set('format', state.format);
  params.set('font', state.font);
  params.set('color', state.accentColor.replace('#', ''));
  params.set('lang', state.language);
  return params.toString();
}

export function decodeStateFromURL(searchParams: URLSearchParams, defaultVal: AppState): AppState {
  const name = searchParams.get('name');
  const role = searchParams.get('role');
  const text = searchParams.get('text');
  const rating = searchParams.get('rating');
  const image = searchParams.get('image');
  const template = searchParams.get('template') as TemplateName | null;
  const format = searchParams.get('format') as FormatName | null;
  const font = searchParams.get('font') as FontName | null;
  const color = searchParams.get('color');
  const lang = searchParams.get('lang') as Language | null;

  return {
    testimonial: {
      clientName: name || defaultVal.testimonial.clientName,
      role: role || defaultVal.testimonial.role,
      reviewText: text || defaultVal.testimonial.reviewText,
      rating: rating ? parseInt(rating, 10) : defaultVal.testimonial.rating,
      imageUrl: image || defaultVal.testimonial.imageUrl,
    },
    template: template && ALL_TEMPLATES.includes(template) ? template : defaultVal.template,
    format: format || defaultVal.format,
    font: font && GOOGLE_FONTS.includes(font) ? font : defaultVal.font,
    accentColor: color ? `#${color}` : defaultVal.accentColor,
    language: lang || defaultVal.language,
    animationEnabled: defaultVal.animationEnabled,
  };
}

export function generateShareUrl(state: AppState): string {
  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}?${encodeStateToURL(state)}`;
}

// ── Keyboard Shortcuts ──
export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  description: string;
  action: string;
}

export const KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
  { key: 'z', ctrl: true, description: 'Undo', action: 'undo' },
  { key: 'z', ctrl: true, shift: true, description: 'Redo', action: 'redo' },
  { key: 'y', ctrl: true, description: 'Redo', action: 'redo' },
  { key: 's', ctrl: true, description: 'Save as preset', action: 'savePreset' },
  { key: 'e', ctrl: true, description: 'Export PNG', action: 'exportPng' },
  { key: 'e', ctrl: true, shift: true, description: 'Export SVG', action: 'exportSvg' },
  { key: 'b', ctrl: true, description: 'Add to batch', action: 'addToBatch' },
  { key: '1', alt: true, description: 'Template: Minimal', action: 'template:minimal' },
  { key: '2', alt: true, description: 'Template: Dark', action: 'template:dark' },
  { key: '3', alt: true, description: 'Template: Social', action: 'template:social' },
  { key: '4', alt: true, description: 'Template: Gradient', action: 'template:gradient' },
  { key: '5', alt: true, description: 'Template: Elegant', action: 'template:elegant' },
  { key: '6', alt: true, description: 'Template: Modern', action: 'template:modern' },
  { key: '7', alt: true, description: 'Template: Glass', action: 'template:glass' },
  { key: '8', alt: true, description: 'Template: Neon', action: 'template:neon' },
  { key: '/', ctrl: true, description: 'Show shortcuts', action: 'showShortcuts' },
];

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
