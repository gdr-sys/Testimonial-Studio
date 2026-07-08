import { useRef } from 'react';
import type { Translations } from '../i18n/translations';
import { ImagePlus, Link2, Trash2 } from 'lucide-react';

interface ImagePickerProps {
  imageUrl: string;
  accentColor: string;
  t: Translations;
  onChange: (url: string) => void;
}

export default function ImagePicker({
  imageUrl,
  accentColor,
  t,
  onChange,
}: ImagePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        onChange(result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      {/* Current Image Preview */}
      {imageUrl && (
        <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-2">
          <img
            src={imageUrl}
            alt="Profile preview"
            className="h-14 w-14 rounded-full object-cover ring-2 ring-white shadow"
            onError={() => onChange('')}
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500 truncate">
              {imageUrl.startsWith('data:') ? 'Uploaded image' : imageUrl.slice(0, 35)}...
            </p>
          </div>
          <button
            onClick={() => {
              onChange('');
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
            className="flex items-center gap-1 rounded-md bg-red-50 px-2 py-1.5 text-xs text-red-600 hover:bg-red-100 transition"
          >
            <Trash2 size={12} />
            {t.removeImage}
          </button>
        </div>
      )}

      {/* Upload Button */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
        id="image-upload"
      />
      <label
        htmlFor="image-upload"
        className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-200 py-2.5 text-sm text-gray-500 transition hover:border-indigo-300 hover:text-indigo-600"
        style={{ borderColor: imageUrl ? accentColor + '40' : undefined }}
      >
        <ImagePlus size={16} />
        {t.uploadImage}
      </label>

      {/* URL Input */}
      <div className="flex items-center gap-2">
        <Link2 size={14} className="shrink-0 text-gray-400" />
        <input
          type="url"
          value={imageUrl.startsWith('data:') ? '' : imageUrl}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.imageUrlPlaceholder}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
        />
      </div>
      <p className="text-[10px] text-gray-400">{t.orPasteUrl}</p>
    </div>
  );
}
