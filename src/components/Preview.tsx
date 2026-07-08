import { forwardRef } from 'react';
import type { TestimonialData, TemplateName, FormatName, FontName } from '../types';
import { FORMAT_DIMENSIONS } from '../types';
import type { Translations } from '../i18n/translations';
import StarRating from './StarRating';
import { Quote, BadgeCheck, Star } from 'lucide-react';

interface PreviewProps {
  testimonial: TestimonialData;
  template: TemplateName;
  format: FormatName;
  font: FontName;
  accentColor: string;
  t: Translations;
  animated?: boolean;
}

interface TemplateProps {
  testimonial: TestimonialData;
  accentColor: string;
  t: Translations;
  font: FontName;
  dimensions: { width?: number; height?: number; minWidth?: number; maxWidth?: number } | null;
  animated?: boolean;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function getContainerStyles(dimensions: TemplateProps['dimensions']) {
  if (!dimensions) {
    return { minWidth: 360, maxWidth: 480 };
  }
  return {
    width: dimensions.width,
    height: dimensions.height,
    minWidth: dimensions.width,
    maxWidth: dimensions.width,
  };
}

const Avatar = ({
  imageUrl,
  name,
  accentColor,
  size = 56,
  animated = false,
}: {
  imageUrl: string;
  name: string;
  accentColor: string;
  size?: number;
  animated?: boolean;
}) => {
  const animationClass = animated ? 'animate-pulse' : '';
  
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        crossOrigin="anonymous"
        style={{ width: size, height: size }}
        className={`rounded-full object-cover ring-2 ring-white/50 ${animationClass}`}
      />
    );
  }
  return (
    <div
      className={`flex items-center justify-center rounded-full font-bold text-white ${animationClass}`}
      style={{
        width: size,
        height: size,
        backgroundColor: accentColor,
        fontSize: size * 0.36,
      }}
    >
      {getInitials(name) || '?'}
    </div>
  );
};

// ═══════════════════════════════════
//  TEMPLATE 1: MINIMAL
// ═══════════════════════════════════
function MinimalTemplate({ testimonial, accentColor, font, dimensions, animated }: TemplateProps) {
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl bg-white p-8 shadow-lg ${animated ? 'animate-fade-in' : ''}`}
      style={{ fontFamily: `'${font}', sans-serif`, ...getContainerStyles(dimensions) }}
    >
      <div className="absolute left-0 top-0 h-1.5 w-full" style={{ backgroundColor: accentColor }} />
      
      <div className="mb-4">
        <Quote size={32} style={{ color: hexToRgba(accentColor, 0.2) }} strokeWidth={1.5} />
      </div>

      <p className="mb-6 flex-1 text-base leading-relaxed text-gray-700" style={{ fontStyle: 'italic' }}>
        "{testimonial.reviewText}"
      </p>

      <div className="mb-5">
        <StarRating rating={testimonial.rating} size={18} color={accentColor} />
      </div>

      <div className="mb-5 h-px w-12" style={{ backgroundColor: hexToRgba(accentColor, 0.3) }} />

      <div className="flex items-center gap-3.5">
        <Avatar imageUrl={testimonial.imageUrl} name={testimonial.clientName} accentColor={accentColor} size={48} animated={animated} />
        <div>
          <p className="text-sm font-semibold text-gray-900">{testimonial.clientName}</p>
          <p className="text-xs text-gray-500">{testimonial.role}</p>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════
//  TEMPLATE 2: DARK
// ═══════════════════════════════════
function DarkTemplate({ testimonial, accentColor, t, font, dimensions, animated }: TemplateProps) {
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl p-8 ${animated ? 'animate-fade-in' : ''}`}
      style={{
        fontFamily: `'${font}', sans-serif`,
        ...getContainerStyles(dimensions),
        background: `linear-gradient(145deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)`,
      }}
    >
      <div
        className={`pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-15 blur-3xl ${animated ? 'animate-pulse' : ''}`}
        style={{ backgroundColor: accentColor }}
      />
      <div
        className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full opacity-10 blur-3xl"
        style={{ backgroundColor: accentColor }}
      />

      <div className="mb-5">
        <StarRating rating={testimonial.rating} size={20} color={accentColor} />
      </div>

      <p className="mb-6 flex-1 text-base leading-relaxed text-gray-200">
        "{testimonial.reviewText}"
      </p>

      <div className="flex items-center gap-4">
        <Avatar imageUrl={testimonial.imageUrl} name={testimonial.clientName} accentColor={accentColor} size={52} animated={animated} />
        <div className="flex-1">
          <p className="text-sm font-semibold text-white">{testimonial.clientName}</p>
          <p className="text-xs text-gray-400">{testimonial.role}</p>
        </div>
        <div
          className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
          style={{ backgroundColor: hexToRgba(accentColor, 0.25), color: accentColor }}
        >
          <BadgeCheck size={12} />
          {t.verifiedCustomer}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════
//  TEMPLATE 3: SOCIAL
// ═══════════════════════════════════
function SocialTemplate({ testimonial, accentColor, font, dimensions, animated }: TemplateProps) {
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-3xl bg-white p-7 shadow-xl ${animated ? 'animate-fade-in' : ''}`}
      style={{ fontFamily: `'${font}', sans-serif`, ...getContainerStyles(dimensions) }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{ background: `radial-gradient(ellipse at top left, ${accentColor} 0%, transparent 60%)` }}
      />

      <div className="relative mb-5 flex items-center gap-3.5">
        <Avatar imageUrl={testimonial.imageUrl} name={testimonial.clientName} accentColor={accentColor} size={52} animated={animated} />
        <div className="flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-bold text-gray-900">{testimonial.clientName}</p>
            <BadgeCheck size={15} style={{ color: accentColor }} />
          </div>
          <p className="text-xs text-gray-500">{testimonial.role}</p>
        </div>
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: hexToRgba(accentColor, 0.1) }}
        >
          <Quote size={20} style={{ color: accentColor }} strokeWidth={2} />
        </div>
      </div>

      <p className="relative mb-5 flex-1 text-[15px] leading-relaxed text-gray-700">
        {testimonial.reviewText}
      </p>

      <div className="relative flex items-center justify-between border-t border-gray-100 pt-4">
        <StarRating rating={testimonial.rating} size={16} color={accentColor} />
        <span
          className="rounded-full px-3 py-1 text-[11px] font-semibold"
          style={{ backgroundColor: hexToRgba(accentColor, 0.08), color: accentColor }}
        >
          {testimonial.rating}/5 ★
        </span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════
//  TEMPLATE 4: GRADIENT
// ═══════════════════════════════════
function GradientTemplate({ testimonial, accentColor, font, dimensions, animated }: TemplateProps) {
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-3xl p-8 text-white ${animated ? 'animate-fade-in' : ''}`}
      style={{
        fontFamily: `'${font}', sans-serif`,
        ...getContainerStyles(dimensions),
        background: `linear-gradient(135deg, ${accentColor} 0%, ${hexToRgba(accentColor, 0.7)} 50%, ${accentColor}dd 100%)`,
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-black/10" />
      <div className={`pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-white/10 blur-3xl ${animated ? 'animate-pulse' : ''}`} />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />

      <div className="relative mb-6 flex items-center gap-4">
        <Avatar imageUrl={testimonial.imageUrl} name={testimonial.clientName} accentColor="#ffffff" size={56} animated={animated} />
        <div>
          <p className="text-lg font-bold">{testimonial.clientName}</p>
          <p className="text-sm opacity-80">{testimonial.role}</p>
        </div>
      </div>

      <div className="relative mb-6">
        <Quote size={40} className="absolute -left-2 -top-2 opacity-20" />
        <p className="flex-1 pl-6 text-lg leading-relaxed">
          {testimonial.reviewText}
        </p>
      </div>

      <div className="relative mt-auto flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={22}
            fill={star <= testimonial.rating ? '#fff' : 'transparent'}
            stroke="#fff"
            strokeWidth={1.5}
            style={{ opacity: star <= testimonial.rating ? 1 : 0.4 }}
          />
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════
//  TEMPLATE 5: ELEGANT
// ═══════════════════════════════════
function ElegantTemplate({ testimonial, accentColor, font, dimensions, animated }: TemplateProps) {
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-none bg-[#faf9f7] p-10 ${animated ? 'animate-fade-in' : ''}`}
      style={{ fontFamily: `'${font}', serif`, ...getContainerStyles(dimensions) }}
    >
      <div className="absolute left-8 top-8 h-16 w-16 border-l-2 border-t-2" style={{ borderColor: accentColor }} />
      <div className="absolute bottom-8 right-8 h-16 w-16 border-b-2 border-r-2" style={{ borderColor: accentColor }} />

      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 h-px w-12" style={{ backgroundColor: accentColor }} />
        <Quote size={28} style={{ color: accentColor }} className="mx-auto" />
      </div>

      <p className="mb-8 flex-1 text-center text-lg italic leading-relaxed text-gray-700">
        "{testimonial.reviewText}"
      </p>

      <div className="mb-6 flex justify-center">
        <StarRating rating={testimonial.rating} size={16} color={accentColor} />
      </div>

      <div className="flex flex-col items-center">
        <Avatar imageUrl={testimonial.imageUrl} name={testimonial.clientName} accentColor={accentColor} size={60} animated={animated} />
        <p className="mt-3 text-sm font-semibold uppercase tracking-widest text-gray-900">{testimonial.clientName}</p>
        <p className="text-xs text-gray-500">{testimonial.role}</p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════
//  TEMPLATE 6: MODERN
// ═══════════════════════════════════
function ModernTemplate({ testimonial, accentColor, font, dimensions, animated }: TemplateProps) {
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl bg-gray-900 p-8 ${animated ? 'animate-fade-in' : ''}`}
      style={{ fontFamily: `'${font}', sans-serif`, ...getContainerStyles(dimensions) }}
    >
      <div
        className="absolute right-0 top-0 h-32 w-32"
        style={{
          background: `linear-gradient(135deg, ${accentColor} 0%, transparent 70%)`,
          clipPath: 'polygon(100% 0, 0 0, 100% 100%)',
        }}
      />
      <div
        className="absolute bottom-0 left-0 h-24 w-24"
        style={{
          background: `linear-gradient(315deg, ${hexToRgba(accentColor, 0.5)} 0%, transparent 70%)`,
          clipPath: 'polygon(0 100%, 100% 100%, 0 0)',
        }}
      />

      <div className="relative mb-6 flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Avatar imageUrl={testimonial.imageUrl} name={testimonial.clientName} accentColor={accentColor} size={50} animated={animated} />
          <div>
            <p className="font-semibold text-white">{testimonial.clientName}</p>
            <p className="text-sm text-gray-400">{testimonial.role}</p>
          </div>
        </div>
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={14}
              fill={star <= testimonial.rating ? accentColor : 'transparent'}
              stroke={star <= testimonial.rating ? accentColor : '#4b5563'}
              strokeWidth={1.5}
            />
          ))}
        </div>
      </div>

      <div className="relative flex-1">
        <div
          className="absolute -left-2 top-0 h-full w-1 rounded-full"
          style={{ backgroundColor: accentColor }}
        />
        <p className="pl-4 text-base leading-relaxed text-gray-300">
          {testimonial.reviewText}
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════
//  TEMPLATE 7: GLASSMORPHISM
// ═══════════════════════════════════
function GlassTemplate({ testimonial, accentColor, font, dimensions, animated }: TemplateProps) {
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-3xl p-8 ${animated ? 'animate-fade-in' : ''}`}
      style={{
        fontFamily: `'${font}', sans-serif`,
        ...getContainerStyles(dimensions),
        background: `linear-gradient(135deg, ${hexToRgba(accentColor, 0.3)} 0%, ${hexToRgba(accentColor, 0.1)} 100%)`,
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.2)',
      }}
    >
      <div className={`pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/20 blur-3xl ${animated ? 'animate-pulse' : ''}`} />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full blur-2xl" style={{ backgroundColor: hexToRgba(accentColor, 0.3) }} />

      <div className="relative mb-6 flex items-center gap-4">
        <div className="rounded-2xl bg-white/20 p-3">
          <Quote size={24} style={{ color: accentColor }} />
        </div>
        <StarRating rating={testimonial.rating} size={18} color={accentColor} />
      </div>

      <p className="relative mb-6 flex-1 text-base leading-relaxed text-gray-800">
        "{testimonial.reviewText}"
      </p>

      <div className="relative flex items-center gap-3 rounded-2xl bg-white/30 p-3">
        <Avatar imageUrl={testimonial.imageUrl} name={testimonial.clientName} accentColor={accentColor} size={44} animated={animated} />
        <div>
          <p className="text-sm font-semibold text-gray-900">{testimonial.clientName}</p>
          <p className="text-xs text-gray-600">{testimonial.role}</p>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════
//  TEMPLATE 8: NEON
// ═══════════════════════════════════
function NeonTemplate({ testimonial, accentColor, font, dimensions, animated }: TemplateProps) {
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl bg-[#0a0a0f] p-8 ${animated ? 'animate-fade-in' : ''}`}
      style={{ fontFamily: `'${font}', sans-serif`, ...getContainerStyles(dimensions) }}
    >
      <div
        className={`pointer-events-none absolute inset-0 rounded-2xl ${animated ? 'animate-pulse' : ''}`}
        style={{
          boxShadow: `inset 0 0 60px ${hexToRgba(accentColor, 0.1)}, 0 0 40px ${hexToRgba(accentColor, 0.2)}`,
        }}
      />
      <div
        className="absolute inset-0 rounded-2xl"
        style={{ border: `1px solid ${hexToRgba(accentColor, 0.3)}` }}
      />

      <div className="relative mb-6 flex items-center justify-between">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={18}
              fill={star <= testimonial.rating ? accentColor : 'transparent'}
              stroke={accentColor}
              strokeWidth={1.5}
              style={{
                filter: star <= testimonial.rating ? `drop-shadow(0 0 4px ${accentColor})` : 'none',
              }}
            />
          ))}
        </div>
        <Quote
          size={28}
          style={{ color: accentColor, filter: `drop-shadow(0 0 8px ${accentColor})` }}
        />
      </div>

      <p className="relative mb-6 flex-1 text-base leading-relaxed text-gray-300">
        "{testimonial.reviewText}"
      </p>

      <div className="relative flex items-center gap-4">
        <div
          className="rounded-full p-0.5"
          style={{
            background: `linear-gradient(135deg, ${accentColor}, ${hexToRgba(accentColor, 0.3)})`,
            boxShadow: `0 0 20px ${hexToRgba(accentColor, 0.5)}`,
          }}
        >
          <Avatar imageUrl={testimonial.imageUrl} name={testimonial.clientName} accentColor={accentColor} size={48} animated={animated} />
        </div>
        <div>
          <p className="font-semibold" style={{ color: accentColor, textShadow: `0 0 10px ${hexToRgba(accentColor, 0.5)}` }}>
            {testimonial.clientName}
          </p>
          <p className="text-sm text-gray-500">{testimonial.role}</p>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════
//  MAIN PREVIEW COMPONENT
// ═══════════════════════════════════
const Preview = forwardRef<HTMLDivElement, PreviewProps>(
  ({ testimonial, template, format, font, accentColor, t, animated = false }, ref) => {
    const dimensions = FORMAT_DIMENSIONS[format];
    const templateProps: TemplateProps = { testimonial, accentColor, t, font, dimensions, animated };

    return (
      <div ref={ref} className="inline-block">
        {template === 'minimal' && <MinimalTemplate {...templateProps} />}
        {template === 'dark' && <DarkTemplate {...templateProps} />}
        {template === 'social' && <SocialTemplate {...templateProps} />}
        {template === 'gradient' && <GradientTemplate {...templateProps} />}
        {template === 'elegant' && <ElegantTemplate {...templateProps} />}
        {template === 'modern' && <ModernTemplate {...templateProps} />}
        {template === 'glass' && <GlassTemplate {...templateProps} />}
        {template === 'neon' && <NeonTemplate {...templateProps} />}
      </div>
    );
  }
);

Preview.displayName = 'Preview';

export default Preview;
