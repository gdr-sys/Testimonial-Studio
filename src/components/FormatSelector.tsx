import type { FormatName } from '../types';
import type { Translations } from '../i18n/translations';
import { cn } from '../utils/cn';
import { Square, RectangleVertical, Smartphone, RectangleHorizontal, PanelTop, Maximize2 } from 'lucide-react';

interface FormatSelectorProps {
  selected: FormatName;
  onChange: (format: FormatName) => void;
  t: Translations;
  accentColor: string;
}

const formats: { name: FormatName; icon: typeof Square; key: keyof Translations; ratio: string }[] = [
  { name: 'auto', icon: Maximize2, key: 'formatAuto', ratio: '' },
  { name: 'square', icon: Square, key: 'formatSquare', ratio: '1:1' },
  { name: 'portrait', icon: RectangleVertical, key: 'formatPortrait', ratio: '4:5' },
  { name: 'story', icon: Smartphone, key: 'formatStory', ratio: '9:16' },
  { name: 'landscape', icon: RectangleHorizontal, key: 'formatLandscape', ratio: '16:9' },
  { name: 'wide', icon: PanelTop, key: 'formatWide', ratio: '2:1' },
];

export default function FormatSelector({ selected, onChange, t, accentColor }: FormatSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {formats.map(({ name, icon: Icon, key, ratio }) => {
        const isActive = selected === name;
        return (
          <button
            key={name}
            onClick={() => onChange(name)}
            className={cn(
              'flex flex-col items-center gap-1 rounded-lg border-2 px-2 py-2 text-[10px] font-medium transition-all duration-200',
              isActive
                ? 'border-current shadow-md scale-[1.02]'
                : 'border-gray-200 hover:border-gray-300 text-gray-500 hover:text-gray-700'
            )}
            style={isActive ? { borderColor: accentColor, color: accentColor } : undefined}
          >
            <Icon size={16} />
            <span className="font-semibold">{name === 'auto' ? t[key] : ratio}</span>
            {name !== 'auto' && (
              <span className="text-[9px] text-gray-400">
                {name === 'square' && 'IG Post'}
                {name === 'portrait' && 'IG Feed'}
                {name === 'story' && 'Stories'}
                {name === 'landscape' && 'YT/LI'}
                {name === 'wide' && 'Twitter'}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
