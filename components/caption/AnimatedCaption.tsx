'use client'

import { memo, useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { SubtitleSegment, SubtitleStyle } from '@/types/subtitle'
import { clamp } from '@/lib/subtitles/utils'
import CaptionText from './CaptionText'

interface AnimatedCaptionProps {
  subtitle: SubtitleSegment
  style: SubtitleStyle
  currentTime: number
  isPlaying: boolean
  videoRef: RefObject<HTMLVideoElement>
}

/**
 * Drives time-based caption effects from the actual video clock. Effects are
 * part of the caption renderer (not decorative CSS loops), so scrubbing and
 * playback always land on the same frame.
 */
function AnimatedCaptionBase({
  subtitle,
  style,
  currentTime,
  isPlaying,
  videoRef,
}: AnimatedCaptionProps) {
  const animated = style.animation !== 'none'
  const [frameTime, setFrameTime] = useState(currentTime)

  useEffect(() => {
    if (!animated) return
    setFrameTime(currentTime)
  }, [animated, currentTime])

  useEffect(() => {
    if (!animated || !isPlaying) return

    let frame = 0
    const tick = () => {
      const video = videoRef.current
      if (video) setFrameTime(video.currentTime)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [animated, isPlaying, videoRef])

  const duration = Math.max(0.001, subtitle.end - subtitle.start)
  const progress = animated
    ? clamp((frameTime - subtitle.start) / duration, 0, 1)
    : 0

  return (
    <CaptionText
      text={subtitle.text}
      style={style}
      progress={progress}
      className="caption-overlay-text"
    />
  )
}

export default memo(AnimatedCaptionBase)
