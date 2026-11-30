export interface SubtitleSegment {
  id: string
  start: number // seconds
  end: number   // seconds
  text: string
}

export type CaptionAnimation = 'none' | 'karaoke' | 'word-bounce' | 'typewriter'

export type CaptionTextTransform = 'none' | 'uppercase' | 'lowercase' | 'capitalize'

/**
 * Full caption style contract.
 *
 * The original fields are kept so existing customisation controls, saved
 * payloads and the FFmpeg exporter continue to work unchanged. The extra
 * fields are supplied by every caption preset and are consumed by the DOM
 * renderer (live preview) and, where ASS supports them, the burn-in renderer.
 */
export interface SubtitleStyle {
  fontFamily: string
  fontSize: number
  fontWeight: 'normal' | 'bold' | '600'
  color: string
  backgroundColor: string
  backgroundOpacity: number
  position: 'top' | 'center' | 'bottom'
  textAlign: 'left' | 'center' | 'right'
  /** Optional alias of textAlign, accepted by the renderer for preset parity. */
  textAlignment?: 'left' | 'center' | 'right'
  outline: boolean
  outlineColor: string
  maxWidth: number // percentage of video width

  // Preset-driven properties
  fontStyle: 'normal' | 'italic'
  gradient: string | null
  strokeColor: string
  strokeWidth: number
  shadow: string | null
  borderRadius: number
  textTransform: CaptionTextTransform
  letterSpacing: number // px
  lineHeight: number
  animation: CaptionAnimation
  highlightColor: string | null
}

export const DEFAULT_SUBTITLE_STYLE: SubtitleStyle = {
  fontFamily: 'Inter',
  fontSize: 22,
  fontWeight: 'bold',
  color: '#ffffff',
  backgroundColor: '#000000',
  backgroundOpacity: 70,
  position: 'bottom',
  textAlign: 'center',
  outline: true,
  outlineColor: '#000000',
  maxWidth: 80,
  fontStyle: 'normal',
  gradient: null,
  strokeColor: '#000000',
  strokeWidth: 0,
  shadow: null,
  borderRadius: 3,
  textTransform: 'none',
  letterSpacing: 0,
  lineHeight: 1.4,
  animation: 'none',
  highlightColor: null,
}
