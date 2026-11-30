'use client'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useEditorStore } from '@/store/editorStore'
import { SubtitleSegment } from '@/types/subtitle'
import { getActiveSubtitle, clamp, sortSubtitles } from '@/lib/subtitles/utils'
import {
  calculateTimelineWidth,
  formatRulerLabel,
  getRulerStep,
} from '@/lib/timeline/geometry'
import clsx from 'clsx'

const MIN_DURATION = 0.1

interface DragState {
  type: 'move' | 'resize-left' | 'resize-right'
  subtitleId: string
  /** Time under the pointer when the drag started (accounts for scroll). */
  grabTime: number
  originalStart: number
  originalEnd: number
}

interface RulerMark {
  time: number
  label: string
  isMajor: boolean
}

export default function Timeline() {
  const subtitles = useEditorStore((state) => state.subtitles)
  const duration = useEditorStore((state) => state.duration)
  const currentTime = useEditorStore((state) => state.currentTime)
  const zoom = useEditorStore((state) => state.zoom)
  const viewportWidth = useEditorStore((state) => state.timelineViewportWidth)
  const selectedSubtitleId = useEditorStore((state) => state.selectedSubtitleId)
  const isPlaying = useEditorStore((state) => state.isPlaying)
  const setCurrentTime = useEditorStore((state) => state.setCurrentTime)
  const setIsPlaying = useEditorStore((state) => state.setIsPlaying)
  const selectSubtitle = useEditorStore((state) => state.selectSubtitle)
  const updateSubtitle = useEditorStore((state) => state.updateSubtitle)
  const setTimelineViewportWidth = useEditorStore((state) => state.setTimelineViewportWidth)
  const fitTimelineToWidth = useEditorStore((state) => state.fitTimelineToWidth)

  const containerRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<DragState | null>(null)
  const animFrameRef = useRef<number>(0)
  const suppressClickUntilRef = useRef(0)
  const fittedDurationRef = useRef(0)
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [scrollLeft, setScrollLeft] = useState(0)

  const sorted = useMemo(() => sortSubtitles(subtitles), [subtitles])
  const activeSubtitle = useMemo(
    () => getActiveSubtitle(subtitles, currentTime),
    [subtitles, currentTime]
  )

  // Pixels per second is the single scale used by ruler, clips and playhead.
  const pps = zoom
  const totalWidth = calculateTimelineWidth(duration, pps, viewportWidth)
  const playheadX = clamp(currentTime * pps, 0, totalWidth)

  // ─── Measure the real viewport (sidebar resizes / window resizes) ──────────
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const measure = () => setTimelineViewportWidth(container.clientWidth)
    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(container)
    return () => observer.disconnect()
  }, [setTimelineViewportWidth])

  // Fit once per loaded video; subsequent resizes keep the user's zoom.
  useLayoutEffect(() => {
    if (duration <= 0 || viewportWidth <= 0) return
    if (fittedDurationRef.current === duration) return
    fittedDurationRef.current = duration
    fitTimelineToWidth()
    if (containerRef.current) containerRef.current.scrollLeft = 0
  }, [duration, viewportWidth, fitTimelineToWidth])

  // ─── Ruler marks (virtualised: only marks inside the visible window) ───────
  const step = getRulerStep(pps)
  const marks = useMemo<RulerMark[]>(() => {
    if (duration <= 0) return []

    const visibleStart = scrollLeft / pps
    const visibleEnd = (scrollLeft + Math.max(viewportWidth, 1)) / pps
    const first = Math.max(0, Math.floor(visibleStart / step) * step)
    const last = Math.min(duration, visibleEnd + step)

    const result: RulerMark[] = []
    for (let t = first; t <= last + 1e-9; t += step) {
      const time = Number(t.toFixed(3))
      const isMajor = step >= 1 || Math.round(time) === time
      result.push({ time, label: formatRulerLabel(time, step), isMajor })
    }
    return result
  }, [duration, pps, scrollLeft, step, viewportWidth])

  // ─── Playhead follows playback without fighting user scroll ───────────────
  useEffect(() => {
    const container = containerRef.current
    if (!isPlaying || !container) return

    const margin = 80
    if (
      playheadX < container.scrollLeft + margin ||
      playheadX > container.scrollLeft + container.clientWidth - margin
    ) {
      container.scrollLeft = Math.max(0, playheadX - container.clientWidth / 2)
    }
  }, [isPlaying, playheadX])

  // ─── Pointer → time uses live scroll offset and actual zoom ────────────────
  const pointerTime = useCallback(
    (clientX: number) => {
      const container = containerRef.current
      if (!container) return 0
      const rect = container.getBoundingClientRect()
      const x = clientX - rect.left + container.scrollLeft
      return clamp(x / pps, 0, duration || 0)
    },
    [duration, pps]
  )

  const handleTimelineClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      // A drag ends with a click event; never treat that as a seek.
      if (performance.now() < suppressClickUntilRef.current || dragRef.current) return
      setCurrentTime(pointerTime(e.clientX))
      if (isPlaying) setIsPlaying(false)
    },
    [isPlaying, pointerTime, setCurrentTime, setIsPlaying]
  )

  // ─── Drag / resize ────────────────────────────────────────────────────────
  const startDrag = useCallback(
    (e: React.MouseEvent, subtitle: SubtitleSegment, type: DragState['type']) => {
      e.stopPropagation()
      e.preventDefault()
      selectSubtitle(subtitle.id)

      dragRef.current = {
        type,
        subtitleId: subtitle.id,
        grabTime: pointerTime(e.clientX),
        originalStart: subtitle.start,
        originalEnd: subtitle.end,
      }
      setDraggedId(subtitle.id)
    },
    [pointerTime, selectSubtitle]
  )

  const endDrag = useCallback(() => {
    if (!dragRef.current) return
    cancelAnimationFrame(animFrameRef.current)
    dragRef.current = null
    suppressClickUntilRef.current = performance.now() + 300
    setDraggedId(null)
  }, [])

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const drag = dragRef.current
      if (!drag) return

      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = requestAnimationFrame(() => {
        const sub = subtitles.find((s) => s.id === drag.subtitleId)
        if (!sub) return

        const delta = pointerTime(e.clientX) - drag.grabTime
        let newStart = drag.originalStart
        let newEnd = drag.originalEnd

        if (drag.type === 'move') {
          const length = drag.originalEnd - drag.originalStart
          newStart = clamp(drag.originalStart + delta, 0, Math.max(0, duration - length))
          newEnd = newStart + length
        } else if (drag.type === 'resize-left') {
          newStart = clamp(drag.originalStart + delta, 0, drag.originalEnd - MIN_DURATION)
        } else {
          newEnd = clamp(drag.originalEnd + delta, drag.originalStart + MIN_DURATION, duration)
        }

        updateSubtitle(drag.subtitleId, { start: newStart, end: newEnd })
      })
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', endDrag)
    window.addEventListener('blur', endDrag)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', endDrag)
      window.removeEventListener('blur', endDrag)
      cancelAnimationFrame(animFrameRef.current)
    }
  }, [duration, endDrag, pointerTime, subtitles, updateSubtitle])

  // Native overflow handles horizontal scrolling; shift+wheel is a convenience.
  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    const container = containerRef.current
    if (!container) return
    if (e.deltaX !== 0 || e.shiftKey) {
      container.scrollLeft += e.deltaX !== 0 ? e.deltaX : e.deltaY
    }
  }, [])

  return (
    <div
      className="timeline-container select-none"
      ref={containerRef}
      onWheel={handleWheel}
      onScroll={(e) => setScrollLeft(e.currentTarget.scrollLeft)}
      onClick={handleTimelineClick}
    >
      <div className="timeline-canvas" style={{ width: totalWidth }}>
        {/* ─── Ruler ──────────────────────────────────────────────────────── */}
        <div className="timeline-ruler" aria-hidden="true">
          {marks.map(({ time, label, isMajor }) => (
            <div
              key={time}
              className="ruler-mark"
              style={{ left: time * pps }}
            >
              <span className={clsx('ruler-mark-label', isMajor && 'major')}>
                {isMajor ? label : ''}
              </span>
              <span className={clsx('ruler-mark-tick', isMajor && 'major')} />
            </div>
          ))}
        </div>

        {/* ─── Caption track ──────────────────────────────────────────────── */}
        <div className="timeline-tracks">
          <div className="timeline-track" role="group" aria-label="Caption clips">
            {marks.map(({ time, isMajor }) => (
              <span
                key={`grid-${time}`}
                className={clsx('timeline-grid-line', isMajor && 'major')}
                style={{ left: time * pps }}
                aria-hidden="true"
              />
            ))}

            {sorted.map((sub) => {
              const left = clamp(sub.start * pps, 0, totalWidth)
              const width = Math.min(
                Math.max((sub.end - sub.start) * pps, 4),
                Math.max(0, totalWidth - left)
              )
              const isActive = activeSubtitle?.id === sub.id
              const isSelected = selectedSubtitleId === sub.id

              return (
                <div
                  key={sub.id}
                  className={clsx(
                    'timeline-block',
                    isActive && 'active',
                    isSelected && 'selected',
                    draggedId === sub.id && 'dragging'
                  )}
                  style={{ left, width }}
                  onMouseDown={(e) => {
                    startDrag(e, sub, 'move')
                    setCurrentTime(sub.start)
                  }}
                  role="button"
                  aria-label={`Subtitle: ${sub.text}`}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      selectSubtitle(sub.id)
                      setCurrentTime(sub.start)
                    }
                  }}
                >
                  <div
                    className="timeline-resize-handle timeline-resize-handle-left"
                    onMouseDown={(e) => startDrag(e, sub, 'resize-left')}
                    aria-hidden="true"
                  />
                  <span className="timeline-block-label pointer-events-none">
                    {sub.text}
                  </span>
                  <div
                    className="timeline-resize-handle timeline-resize-handle-right"
                    onMouseDown={(e) => startDrag(e, sub, 'resize-right')}
                    aria-hidden="true"
                  />
                </div>
              )
            })}
          </div>
          <div className="timeline-grid" aria-hidden="true">
            {marks.map(({ time, isMajor }) => (
              <span
                key={`canvas-grid-${time}`}
                className={clsx('timeline-grid-line', isMajor && 'major')}
                style={{ left: time * pps }}
              />
            ))}
          </div>
        </div>

        {/* ─── Playhead ─────────────────────────────────────────────────── */}
        <div className="playhead" style={{ left: playheadX }} aria-hidden="true" />
      </div>
    </div>
  )
}
