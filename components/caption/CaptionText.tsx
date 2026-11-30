'use client'

import { memo, useMemo } from 'react'
import type { CSSProperties } from 'react'
import { SubtitleStyle } from '@/types/subtitle'
import {
  buildCaptionBoxStyle,
  buildCaptionTextStyle,
  getCaptionWords,
  getKaraokeWordCount,
} from '@/lib/captionRenderer'

interface CaptionTextProps {
  text: string
  style: SubtitleStyle
  /** 0–1 progress through the active subtitle. Undefined = static render. */
  progress?: number
  /** Used by preset cards: show a representative animation frame. */
  preview?: boolean
  className?: string
}

function CaptionTextBase({ text, style, progress, preview = false, className }: CaptionTextProps) {
  const words = useMemo(() => getCaptionWords(text), [text])
  const wordCount = useMemo(
    () => words.filter((word) => !word.isSpace).length,
    [words]
  )
  const boxStyle = useMemo(() => buildCaptionBoxStyle(style), [style])
  const textStyle = useMemo(() => buildCaptionTextStyle(style), [style])

  const rendered = useMemo(() => {
    const frame = preview ? 0.45 : progress ?? 0

    if (style.animation === 'typewriter' && !preview) {
      const visible = Math.max(1, Math.ceil(frame * text.length))
      return <span style={textStyle}>{text.slice(0, visible)}</span>
    }

    const activeWord = Math.min(
      wordCount - 1,
      Math.max(0, Math.floor(frame * wordCount))
    )
    const sungWords = getKaraokeWordCount(wordCount, frame)

    return words.map((word) => {
      if (word.isSpace) {
        return (
          <span key={`space-${word.index}`} style={{ whiteSpace: 'pre' }}>
            {word.value}
          </span>
        )
      }

      const highlighted = style.animation === 'karaoke'
        ? word.index < sungWords
        : Boolean(style.highlightColor) && (word.index % 2 === 0 || word.index === wordCount - 1)

      const wordStyle: CSSProperties = highlighted && style.highlightColor
        ? buildCaptionTextStyle(style, { color: style.highlightColor })
        : textStyle

      if (style.animation === 'word-bounce' && !preview && word.index === activeWord) {
        wordStyle.display = 'inline-block'
        wordStyle.transform = 'translateY(-0.12em) scale(1.12)'
        wordStyle.transition = 'transform 80ms linear'
      }

      return (
        <span key={`word-${word.index}`} style={wordStyle}>
          {word.value}
        </span>
      )
    })
  }, [preview, progress, style, text, textStyle, wordCount, words])

  return (
    <span className={className} style={boxStyle}>
      {rendered}
    </span>
  )
}

export default memo(CaptionTextBase)
