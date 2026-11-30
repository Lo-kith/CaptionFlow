import { SubtitleStyle } from '@/types/subtitle'

export type PresetCategory = 'Premium' | 'Modern' | 'Social media' | 'Creative'

export interface CaptionPreset {
  id: string
  name: string
  category: PresetCategory
  /** Immutable base configuration. Customisation happens on a copy in the store. */
  config: SubtitleStyle
}

/**
 * Shared base for all presets. Only differences are declared per preset so
 * configuration is never duplicated across the catalog.
 */
const BASE_CONFIG: SubtitleStyle = {
  fontFamily: 'Inter',
  fontSize: 24,
  fontWeight: 'bold',
  color: '#ffffff',
  backgroundColor: '#000000',
  backgroundOpacity: 0,
  position: 'bottom',
  textAlign: 'center',
  outline: true,
  outlineColor: '#000000',
  maxWidth: 82,
  fontStyle: 'normal',
  gradient: null,
  strokeColor: '#000000',
  strokeWidth: 1.5,
  shadow: '0 2px 10px rgba(0, 0, 0, 0.85)',
  borderRadius: 4,
  textTransform: 'none',
  letterSpacing: 0,
  lineHeight: 1.3,
  animation: 'none',
  highlightColor: null,
}

function preset(
  id: string,
  name: string,
  category: PresetCategory,
  overrides: Partial<SubtitleStyle>
): CaptionPreset {
  return {
    id,
    name,
    category,
    config: Object.freeze({ ...BASE_CONFIG, ...overrides }),
  }
}

export const CAPTION_PRESETS: readonly CaptionPreset[] = Object.freeze([
  // ─── Premium ──────────────────────────────────────────────────────────────
  preset('classic-gold', 'Classic Gold', 'Premium', {
    fontFamily: 'Georgia',
    fontSize: 26,
    highlightColor: '#f5c451',
    strokeColor: '#6b4b12',
    strokeWidth: 1,
    shadow: '0 2px 12px rgba(0, 0, 0, 0.9)',
    letterSpacing: 0.3,
  }),
  preset('sapphire-script', 'Sapphire Script', 'Premium', {
    fontFamily: 'Georgia',
    fontStyle: 'italic',
    fontSize: 27,
    color: '#e6f1ff',
    highlightColor: '#60a5fa',
    shadow: '0 0 18px rgba(59, 130, 246, 0.55), 0 3px 10px rgba(0, 0, 0, 0.8)',
    strokeColor: '#0c2d63',
    strokeWidth: 1,
  }),
  preset('royal-serif', 'Royal Serif', 'Premium', {
    fontFamily: 'Georgia',
    fontSize: 25,
    highlightColor: '#d4af37',
    letterSpacing: 0.6,
    lineHeight: 1.45,
    shadow: '0 3px 14px rgba(0, 0, 0, 0.9)',
  }),
  preset('chrome', 'Chrome', 'Premium', {
    fontFamily: 'Arial',
    fontSize: 28,
    gradient: 'linear-gradient(180deg, #ffffff 0%, #c8cdd4 42%, #f8fafc 54%, #79828e 100%)',
    strokeColor: '#3f4650',
    strokeWidth: 1,
    shadow: '0 1px 0 #6b7280, 0 2px 0 #4b5563, 0 8px 18px rgba(0, 0, 0, 0.8)',
    outline: false,
  }),
  preset('luxury-black', 'Luxury Black', 'Premium', {
    fontFamily: 'Inter',
    fontSize: 23,
    backgroundColor: '#050505',
    backgroundOpacity: 82,
    borderRadius: 6,
    strokeWidth: 0,
    outline: false,
    shadow: '0 6px 22px rgba(0, 0, 0, 0.9)',
    letterSpacing: 0.2,
  }),

  // ─── Modern ───────────────────────────────────────────────────────────────
  preset('azure-slant', 'Azure Slant', 'Modern', {
    fontStyle: 'italic',
    fontSize: 26,
    highlightColor: '#38bdf8',
    shadow: '0 3px 14px rgba(2, 132, 199, 0.55), 0 2px 8px rgba(0, 0, 0, 0.85)',
    strokeColor: '#0b3a5e',
  }),
  preset('gradient-base', 'Gradient Base', 'Modern', {
    gradient: 'linear-gradient(90deg, #ffffff 0%, #fed7aa 45%, #fb923c 100%)',
    highlightColor: '#fbbf24',
    shadow: '0 3px 14px rgba(251, 146, 60, 0.45)',
    strokeColor: '#7c2d12',
  }),
  preset('neon-pulse', 'Neon Pulse', 'Modern', {
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    color: '#ffffff',
    highlightColor: '#22d3ee',
    strokeColor: '#083344',
    shadow: '0 0 6px #22d3ee, 0 0 20px rgba(34, 211, 238, 0.65), 0 2px 8px rgba(0, 0, 0, 0.9)',
  }),
  preset('minimal-white', 'Minimal White', 'Modern', {
    fontSize: 22,
    shadow: '0 1px 5px rgba(0, 0, 0, 0.9)',
    strokeWidth: 1,
    borderRadius: 3,
  }),
  preset('bold-impact', 'Bold Impact', 'Modern', {
    fontFamily: 'Arial',
    fontSize: 30,
    textTransform: 'uppercase',
    strokeColor: '#000000',
    strokeWidth: 3,
    shadow: '0 4px 0 rgba(0, 0, 0, 0.75), 0 8px 18px rgba(0, 0, 0, 0.8)',
  }),

  // ─── Social media ─────────────────────────────────────────────────────────
  preset('viral-pop', 'Viral Pop', 'Social media', {
    fontSize: 27,
    textTransform: 'uppercase',
    highlightColor: '#facc15',
    strokeColor: '#111827',
    strokeWidth: 2,
    shadow: '0 3px 0 rgba(0, 0, 0, 0.8), 0 6px 16px rgba(0, 0, 0, 0.85)',
  }),
  preset('karaoke', 'Karaoke', 'Social media', {
    fontSize: 26,
    color: '#f8fafc',
    highlightColor: '#f97316',
    animation: 'karaoke',
    strokeColor: '#000000',
    strokeWidth: 2,
    shadow: '0 2px 10px rgba(0, 0, 0, 0.9)',
  }),
  preset('word-bounce', 'Word Bounce', 'Social media', {
    fontSize: 26,
    highlightColor: '#fb923c',
    animation: 'word-bounce',
    strokeColor: '#1f2937',
    strokeWidth: 2,
    shadow: '0 4px 14px rgba(0, 0, 0, 0.85)',
  }),
  preset('boxed-caption', 'Boxed Caption', 'Social media', {
    backgroundColor: '#000000',
    backgroundOpacity: 88,
    borderRadius: 8,
    fontSize: 23,
    strokeWidth: 0,
    outline: false,
    shadow: '0 5px 18px rgba(0, 0, 0, 0.8)',
  }),
  preset('typewriter', 'Typewriter', 'Social media', {
    fontFamily: 'Courier New',
    fontSize: 24,
    animation: 'typewriter',
    backgroundColor: '#000000',
    backgroundOpacity: 65,
    borderRadius: 3,
    strokeWidth: 0,
    outline: false,
    shadow: '0 2px 8px rgba(0, 0, 0, 0.85)',
  }),

  // ─── Creative ─────────────────────────────────────────────────────────────
  preset('retro-vhs', 'Retro VHS', 'Creative', {
    fontFamily: 'Courier New',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    highlightColor: '#fb7185',
    strokeColor: '#111827',
    strokeWidth: 1,
    shadow: '2px 0 rgba(251, 113, 133, 0.6), -2px 0 rgba(34, 211, 238, 0.6), 0 2px 8px rgba(0, 0, 0, 0.9)',
  }),
  preset('comic-pop', 'Comic Pop', 'Creative', {
    fontFamily: 'Trebuchet MS',
    fontSize: 27,
    highlightColor: '#fde047',
    strokeColor: '#111827',
    strokeWidth: 3,
    shadow: '3px 3px 0 #111827, 0 6px 14px rgba(0, 0, 0, 0.8)',
  }),
  preset('cinematic', 'Cinematic', 'Creative', {
    fontFamily: 'Georgia',
    fontSize: 20,
    fontWeight: 'normal',
    letterSpacing: 0.5,
    lineHeight: 1.5,
    strokeWidth: 1,
    shadow: '0 2px 8px rgba(0, 0, 0, 0.95)',
  }),
  preset('gradient-glow', 'Gradient Glow', 'Creative', {
    gradient: 'linear-gradient(90deg, #f97316 0%, #facc15 50%, #fed7aa 100%)',
    highlightColor: '#fdba74',
    strokeColor: '#7c2d12',
    shadow: '0 0 16px rgba(249, 115, 22, 0.6), 0 2px 10px rgba(0, 0, 0, 0.85)',
  }),
  preset('modern-clean', 'Modern Clean', 'Creative', {
    fontSize: 22,
    fontWeight: '600',
    strokeWidth: 1,
    shadow: '0 1px 6px rgba(0, 0, 0, 0.85)',
    letterSpacing: 0.1,
  }),
])

export const PRESET_CATEGORIES: readonly PresetCategory[] = Object.freeze([
  'Premium',
  'Modern',
  'Social media',
  'Creative',
])

const PRESET_MAP = new Map(CAPTION_PRESETS.map((item) => [item.id, item]))

export function getPreset(id: string | null): CaptionPreset | null {
  return id ? PRESET_MAP.get(id) ?? null : null
}

/** Return an independent copy; presets must never be mutated by customisation. */
export function cloneStyle(style: SubtitleStyle): SubtitleStyle {
  return { ...style }
}

/** True when the live style has been customised away from its preset base. */
export function isStyleModified(style: SubtitleStyle, base: SubtitleStyle): boolean {
  return (Object.keys(base) as (keyof SubtitleStyle)[]).some(
    (key) => style[key] !== base[key]
  )
}
