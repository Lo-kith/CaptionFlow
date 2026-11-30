/**
 * Shared timeline geometry.
 *
 * Keeping every width/zoom calculation in one pure module ensures the ruler,
 * clips, grid and playhead use exactly the same scale, and that the controls
 * bar fits the timeline without having to query the DOM itself.
 */
export const MIN_ZOOM = 20
export const MAX_ZOOM = 500
export const TIMELINE_END_PADDING = 40
export const RULER_HEIGHT = 28

export function calculateFitZoom(viewportWidth: number, duration: number): number {
  if (viewportWidth <= 0 || duration <= 0) return 100
  const usableWidth = Math.max(0, viewportWidth - TIMELINE_END_PADDING)
  return clampZoom(usableWidth / duration)
}

export function calculateTimelineWidth(
  duration: number,
  pixelsPerSecond: number,
  viewportWidth: number
): number {
  // Never invent an 800px minimum: the canvas must fill the available width
  // exactly, and only grow when the media is longer than the viewport.
  return Math.max(duration * pixelsPerSecond + TIMELINE_END_PADDING, viewportWidth || 0)
}

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
}

/** Ruler step in seconds that keeps labels readable at the current zoom. */
export function getRulerStep(pixelsPerSecond: number): number {
  if (pixelsPerSecond < 30) return 10
  if (pixelsPerSecond < 60) return 5
  if (pixelsPerSecond < 120) return 2
  if (pixelsPerSecond >= 200) return 0.5
  return 1
}

export function formatRulerLabel(time: number, stepSeconds: number): string {
  const mins = Math.floor(time / 60)
  const seconds = time % 60
  const secondsText = stepSeconds < 1
    ? seconds.toFixed(1).padStart(4, '0')
    : String(Math.floor(seconds)).padStart(2, '0')
  return `${String(mins).padStart(2, '0')}:${secondsText}`
}
