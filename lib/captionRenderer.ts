import type { CSSProperties } from 'react'
import { DEFAULT_SUBTITLE_STYLE, SubtitleStyle } from '@/types/subtitle'

function withDefaults(style?: SubtitleStyle | null): SubtitleStyle {
  return style ?? DEFAULT_SUBTITLE_STYLE
}

export function hexToRgba(hex: string, opacity: number): string {
  const value = /^#?([0-9a-f]{6})$/i.exec(hex ?? '')
  if (!value) return `rgba(0, 0, 0, ${Math.max(0, Math.min(100, opacity)) / 100})`
  const int = parseInt(value[1], 16)
  const r = (int >> 16) & 255
  const g = (int >> 8) & 255
  const b = int & 255
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(100, opacity)) / 100})`
}

export function resolvedTextAlign(style?: SubtitleStyle | null): SubtitleStyle['textAlign'] {
  const value = withDefaults(style)
  return value.textAlignment ?? value.textAlign ?? 'center'
}

/** Styles the caption box (background, padding, alignment). */
export function buildCaptionBoxStyle(style?: SubtitleStyle | null): CSSProperties {
  const value = withDefaults(style)
  return {
    display: 'inline-block',
    maxWidth: '100%',
    padding: '4px 10px',
    borderRadius: `${value.borderRadius ?? 3}px`,
    backgroundColor: hexToRgba(value.backgroundColor ?? '#000000', value.backgroundOpacity ?? 0),
    textAlign: resolvedTextAlign(value),
    whiteSpace: 'pre-wrap',
  }
}

/** Styles the glyphs themselves. Shared by the live overlay and preset cards. */
export function buildCaptionTextStyle(
  style?: SubtitleStyle | null,
  overrides?: { color?: string }
): CSSProperties {
  const value = withDefaults(style)
  const outlineColor = value.strokeColor || value.outlineColor || '#000000'
  const shadows: string[] = []

  if (value.outline && !value.strokeWidth) {
    shadows.push(
      `1px 1px 0 ${outlineColor}`,
      `-1px -1px 0 ${outlineColor}`,
      `1px -1px 0 ${outlineColor}`,
      `-1px 1px 0 ${outlineColor}`
    )
  }
  if (value.shadow) shadows.push(value.shadow)

  const css: CSSProperties = {
    fontFamily: value.fontFamily || 'Inter',
    fontSize: `${value.fontSize ?? 22}px`,
    fontWeight: value.fontWeight || 'bold',
    fontStyle: value.fontStyle || 'normal',
    color: overrides?.color ?? value.color ?? '#ffffff',
    textAlign: resolvedTextAlign(value),
    textTransform: value.textTransform || 'none',
    letterSpacing: `${value.letterSpacing ?? 0}px`,
    lineHeight: value.lineHeight ?? 1.4,
    textShadow: shadows.length ? shadows.join(', ') : undefined,
    WebkitTextStroke:
      value.strokeWidth && value.strokeWidth > 0
        ? `${value.strokeWidth}px ${outlineColor}`
        : undefined,
  }

  const gradient = value.gradient && !overrides?.color ? value.gradient : null
  if (gradient) {
    css.backgroundImage = gradient
    css.WebkitBackgroundClip = 'text'
    css.backgroundClip = 'text'
    css.WebkitTextFillColor = 'transparent'
    css.color = 'transparent'
  } else if (overrides?.color && value.gradient) {
    // Explicit highlight wins over the gradient fill.
    css.WebkitTextFillColor = overrides.color
  }

  return css
}

export interface CaptionWord {
  value: string
  index: number
  isSpace: boolean
}

/** Split into words while retaining whitespace for exact layout. */
export function getCaptionWords(text: string): CaptionWord[] {
  const tokens = text.split(/(\s+)/)
  let wordIndex = -1
  return tokens
    .filter((token) => token.length > 0)
    .map((token) => {
      const isSpace = /^\s+$/.test(token)
      if (!isSpace) wordIndex += 1
      return { value: token, index: wordIndex, isSpace }
    })
}

/** Number of words that should be fully rendered/highlighted at this time. */
export function getKaraokeWordCount(wordCount: number, progress: number): number {
  if (wordCount <= 0) return 0
  return Math.max(1, Math.ceil(Math.max(0, Math.min(1, progress)) * wordCount))
}
