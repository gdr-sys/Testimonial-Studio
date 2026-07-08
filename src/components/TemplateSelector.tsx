import type { TemplateName } from '../types';
import type { Translations } from '../i18n/translations';
import { cn } from '../utils/cn';
import { Sun, Moon, Share2, Palette, Crown, Shapes, Sparkles, Zap } from 'lucide-react';

interface TemplateSelectorProps {
  selected: TemplateName;
  onChange: (template: TemplateName) => void;
  t: Translations;
  accentColor: string;
}

const templates: { name: TemplateName; icon: typeof Sun; key: keyof Translations }[] = [
  { name: 'minimal', icon: Sun, key: 'templateMinimal' },
  { name: 'dark', icon: Moon, key: 'templateDark' },
  { name: 'social', icon: Share2, key: 'templateSocial' },
  { name: 'gradient', icon: Palette, key: 'templateGradient' },
  { name: 'elegant', icon: Crown, key: 'templateElegant' },
  { name: 'modern', icon: Shapes, key: 'templateModern' },
  { name: 'glass', icon: Sparkles, key: 'templateGlass' },
  { name: 'neon', icon: Zap, key: 'templateNeon' },
];

export default function TemplateSelector({ selected, onChange, t, accentColor }: TemplateSelectorProps) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {templates.map(({ name, icon: Icon, key }) => {
        const isActive = selected === name;
        return (
          <button
            key={name}
            onClick={() => onChange(name)}
            className={cn(
              'flex flex-col items-center gap-1.5 rounded-xl border-2 px-2 py-2.5 text-[10px] font-medium transition-all duration-200',
              isActive
                ? 'border-current shadow-md scale-[1.02]'
                : 'border-gray-200 hover:border-gray-300 text-gray-500 hover:text-gray-700'
            )}
            style={isActive ? { borderColor: accentColor, color: accentColor } : undefined}
          >
            <Icon size={16} />
            <span>{t[key]}</span>
          </button>
        );
      })}
    </div>
  );
}
