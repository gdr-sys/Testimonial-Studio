import { toPng, toSvg } from 'html-to-image';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { AppState, TemplateName } from '../types';

const TEMPLATES: TemplateName[] = ['minimal', 'dark', 'social', 'gradient', 'elegant', 'modern', 'glass', 'neon'];

export async function exportToPng(element: HTMLElement, filename: string): Promise<void> {
  const dataUrl = await toPng(element, {
    pixelRatio: 3,
    cacheBust: true,
    style: {
      transform: 'scale(1)',
      transformOrigin: 'top left',
    },
  });
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

export async function exportToSvg(element: HTMLElement, filename: string): Promise<void> {
  const dataUrl = await toSvg(element, {
    cacheBust: true,
    style: {
      transform: 'scale(1)',
      transformOrigin: 'top left',
    },
  });
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

export async function exportToJson(state: AppState, filename: string): Promise<void> {
  const json = JSON.stringify(state, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  saveAs(blob, filename);
}

export function importFromJson(file: File): Promise<AppState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = e.target?.result as string;
        const state = JSON.parse(json) as AppState;
        resolve(state);
      } catch (err) {
        reject(new Error('Invalid JSON file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

export async function batchExport(
  renderElement: (template: TemplateName) => Promise<HTMLElement>,
  state: AppState,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder('testimonials');
  
  if (!folder) throw new Error('Failed to create ZIP folder');

  for (let i = 0; i < TEMPLATES.length; i++) {
    const template = TEMPLATES[i];
    onProgress?.(i + 1, TEMPLATES.length);
    
    try {
      const element = await renderElement(template);
      const dataUrl = await toPng(element, {
        pixelRatio: 3,
        cacheBust: true,
      });
      
      // Convert data URL to blob
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      
      folder.file(`testimonial-${template}-${state.format}.png`, blob);
    } catch (err) {
      console.error(`Failed to export ${template}:`, err);
    }
  }

  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, `testimonials-batch-${Date.now()}.zip`);
}

export async function shareNative(element: HTMLElement, title: string): Promise<boolean> {
  if (!navigator.share) return false;

  try {
    const dataUrl = await toPng(element, { pixelRatio: 2 });
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const file = new File([blob], 'testimonial.png', { type: 'image/png' });

    await navigator.share({
      title,
      files: [file],
    });
    return true;
  } catch (err) {
    // User cancelled or error
    console.error('Share failed:', err);
    return false;
  }
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export function generateShareUrl(state: AppState): string {
  const baseUrl = window.location.origin + window.location.pathname;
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
  
  return `${baseUrl}?${params.toString()}`;
}
