'use client'

import { memo, useMemo } from 'react'
import { RotateCcw } from 'lucide-react'
import { useEditorStore } from '@/store/editorStore'
import { SubtitleStyle } from '@/types/subtitle'
import {
  CAPTION_PRESETS,
  CaptionPreset,
  PRESET_CATEGORIES,
  isStyleModified,
} from '@/lib/captionPresets'
import CaptionText from '@/components/caption/CaptionText'

const FONTS = ['Inter', 'Arial', 'Georgia', 'Courier New', 'Trebuchet MS', 'Times New Roman']
const FONT_SIZES = [14, 16, 18, 20, 22, 24, 28, 32, 36]

interface PresetCardProps {
  preset: CaptionPreset
  previewText: string
  selected: boolean
  edited: boolean
  onApply: (id: string) => void
}

const PresetCard = memo(function PresetCard({
  preset,
  previewText,
  selected,
  edited,
  onApply,
}: PresetCardProps) {
  // Scale the real preset down for the thumbnail without touching its config.
  const previewStyle = useMemo<SubtitleStyle>(
    () => {
      const stroke = preset.config.strokeWidth ?? 0
      const shadow = preset.config.shadow
      return {
        ...preset.config,
        fontSize: Math.max(14, Math.min(18, Math.round(preset.config.fontSize * 0.62))),
        strokeWidth: stroke > 0 ? Math.min(1.25, Math.max(0.6, stroke * 0.4)) : 0,
        letterSpacing: 0,
        lineHeight: 1.15,
        shadow: shadow ? '0 1px 3px rgba(0, 0, 0, 0.9)' : null,
        maxWidth: 100,
      }
    },
    [preset]
  )

  return (
    <button
      type="button"
      className={`preset-card${selected ? ' selected' : ''}`}
      onClick={() => onApply(preset.id)}
      aria-pressed={selected}
      aria-label={`Apply ${preset.name} caption style`}
      title={preset.name}
    >
      <span className="preset-card-header">
        <span className="preset-card-name">{preset.name}</span>
        {edited && <span className="preset-card-edited">Edited</span>}
      </span>
      <span className="preset-card-preview">
        <CaptionText text={previewText} style={previewStyle} preview />
      </span>
    </button>
  )
})

export default function StylePanel() {
  const style = useEditorStore((state) => state.style)
  const baseStyle = useEditorStore((state) => state.baseStyle)
  const activePresetId = useEditorStore((state) => state.activePresetId)
  const subtitles = useEditorStore((state) => state.subtitles)
  const updateStyle = useEditorStore((state) => state.updateStyle)
  const applyPreset = useEditorStore((state) => state.applyPreset)
  const resetPreset = useEditorStore((state) => state.resetPreset)

  const modified = isStyleModified(style, baseStyle)

  // Use the project's own caption text so thumbnails reflect real content.
  const previewText = useMemo(() => {
    const sample = subtitles.find((item) => item.text.trim())
    const normalized = sample?.text.replace(/\s+/g, ' ').trim() ?? ''
    if (!normalized) return 'Your caption text'
    return normalized.length > 28 ? `${normalized.slice(0, 28).trimEnd()}…` : normalized
  }, [subtitles])

  const update = <K extends keyof SubtitleStyle>(key: K, value: SubtitleStyle[K]) => {
    updateStyle({ [key]: value })
  }

  return (
    <div className="p-3 space-y-4 overflow-y-auto h-full preset-panel">
      <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
        Caption Styles
      </h3>

      {/* ─── Presets ───────────────────────────────────────────────────────── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-text-muted">
            {CAPTION_PRESETS.length} presets
          </span>
          <button
            type="button"
            className="preset-reset-button"
            onClick={resetPreset}
            disabled={!modified}
            aria-label="Reset style to the original preset"
            title="Reset to original preset"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        {PRESET_CATEGORIES.map((category) => (
          <div key={category} className="space-y-2">
            <h4 className="text-[11px] text-text-disabled uppercase tracking-wider font-semibold">
              {category}
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {CAPTION_PRESETS.filter((item) => item.category === category).map((item) => (
                <PresetCard
                  key={item.id}
                  preset={item}
                  previewText={previewText}
                  selected={activePresetId === item.id}
                  edited={activePresetId === item.id && modified}
                  onApply={applyPreset}
                />
              ))}
            </div>
          </div>
        ))}
      </section>

      <div className="border-t border-bg-border pt-4 space-y-4">
        <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
          Customize
        </h3>

        {/* Font */}
        <section className="space-y-2">
          <label className="text-xs text-text-muted">Font</label>
          <select
            className="input text-sm"
            value={style.fontFamily}
            onChange={(e) => update('fontFamily', e.target.value)}
            aria-label="Font family"
          >
            {FONTS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </section>

        {/* Size & Weight */}
        <div className="grid grid-cols-2 gap-2">
          <section className="space-y-1">
            <label className="text-xs text-text-muted">Size</label>
            <select
              className="input text-sm"
              value={style.fontSize}
              onChange={(e) => update('fontSize', parseInt(e.target.value))}
              aria-label="Font size"
            >
              {FONT_SIZES.map((s) => (
                <option key={s} value={s}>{s}px</option>
              ))}
            </select>
          </section>
          <section className="space-y-1">
            <label className="text-xs text-text-muted">Weight</label>
            <select
              className="input text-sm"
              value={style.fontWeight}
              onChange={(e) => update('fontWeight', e.target.value as SubtitleStyle['fontWeight'])}
              aria-label="Font weight"
            >
              <option value="normal">Normal</option>
              <option value="600">Semi-bold</option>
              <option value="bold">Bold</option>
            </select>
          </section>
        </div>

        {/* Text color */}
        <section className="space-y-1">
          <label className="text-xs text-text-muted">Text Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={style.color}
              onChange={(e) => update('color', e.target.value)}
              className="w-8 h-8 rounded cursor-pointer bg-transparent border border-bg-border"
              aria-label="Text color"
            />
            <input
              type="text"
              className="input text-xs font-mono flex-1"
              value={style.color}
              onChange={(e) => {
                if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
                  update('color', e.target.value)
                }
              }}
              aria-label="Text color hex"
            />
          </div>
        </section>

        {/* Preset-specific fine tuning */}
        <div className="grid grid-cols-2 gap-2">
          <section className="space-y-1">
            <label className="text-xs text-text-muted">Italic</label>
            <button
              type="button"
              className={`segment-toggle ${style.fontStyle === 'italic' ? 'active' : ''}`}
              onClick={() => update('fontStyle', style.fontStyle === 'italic' ? 'normal' : 'italic')}
              aria-pressed={style.fontStyle === 'italic'}
            >
              {style.fontStyle === 'italic' ? 'On' : 'Off'}
            </button>
          </section>
          <section className="space-y-1">
            <label className="text-xs text-text-muted">Highlight</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={style.highlightColor ?? '#f97316'}
                onChange={(e) => update('highlightColor', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer bg-transparent border border-bg-border"
                aria-label="Highlight color"
              />
              <button
                type="button"
                className={`segment-toggle ${style.highlightColor ? 'active' : ''}`}
                onClick={() => update('highlightColor', style.highlightColor ? null : '#f97316')}
                aria-pressed={Boolean(style.highlightColor)}
              >
                {style.highlightColor ? 'On' : 'Off'}
              </button>
            </div>
          </section>
        </div>

        <section className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-xs text-text-muted">Stroke</label>
            <span className="text-xs text-text-muted">{style.strokeWidth ?? 0}px</span>
          </div>
          <input
            type="range"
            min={0}
            max={4}
            step={0.5}
            value={style.strokeWidth ?? 0}
            onChange={(e) => update('strokeWidth', parseFloat(e.target.value))}
            className="w-full accent-accent"
            aria-label="Text stroke width"
          />
        </section>

        {/* Background */}
        <section className="space-y-1">
          <label className="text-xs text-text-muted">Background</label>
          <div className="flex items-center gap-2 mb-1">
            <input
              type="color"
              value={style.backgroundColor}
              onChange={(e) => update('backgroundColor', e.target.value)}
              className="w-8 h-8 rounded cursor-pointer bg-transparent border border-bg-border"
              aria-label="Background color"
            />
            <input
              type="text"
              className="input text-xs font-mono flex-1"
              value={style.backgroundColor}
              onChange={(e) => {
                if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
                  update('backgroundColor', e.target.value)
                }
              }}
              aria-label="Background color hex"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-text-muted w-16">Opacity</label>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={style.backgroundOpacity}
              onChange={(e) => update('backgroundOpacity', parseInt(e.target.value))}
              className="flex-1 accent-accent"
              aria-label="Background opacity"
            />
            <span className="text-xs text-text-muted w-8 text-right">
              {style.backgroundOpacity}%
            </span>
          </div>
        </section>

        {/* Position */}
        <section className="space-y-1">
          <label className="text-xs text-text-muted">Position</label>
          <div className="flex gap-1">
            {(['top', 'center', 'bottom'] as const).map((pos) => (
              <button
                key={pos}
                className={`segment-toggle ${style.position === pos ? 'active' : ''}`}
                onClick={() => update('position', pos)}
                aria-pressed={style.position === pos}
              >
                <span className="capitalize">{pos}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Alignment */}
        <section className="space-y-1">
          <label className="text-xs text-text-muted">Alignment</label>
          <div className="flex gap-1">
            {(['left', 'center', 'right'] as const).map((align) => (
              <button
                key={align}
                className={`segment-toggle ${style.textAlign === align ? 'active' : ''}`}
                onClick={() => update('textAlign', align)}
                aria-pressed={style.textAlign === align}
              >
                <span className="capitalize">{align}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Outline */}
        <section className="flex items-center justify-between">
          <label className="text-xs text-text-muted" htmlFor="outline-toggle">
            Text outline
          </label>
          <button
            id="outline-toggle"
            role="switch"
            aria-checked={style.outline}
            className={`relative w-9 h-5 rounded-full transition-colors ${
              style.outline ? 'bg-accent' : 'bg-bg-elevated'
            }`}
            onClick={() => update('outline', !style.outline)}
          >
            <span
              className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                style.outline ? 'translate-x-4' : 'translate-x-0.5'
              }`}
            />
          </button>
        </section>

        {style.outline && (
          <section className="space-y-1">
            <label className="text-xs text-text-muted">Outline Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={style.outlineColor}
                onChange={(e) => update('outlineColor', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer bg-transparent border border-bg-border"
                aria-label="Outline color"
              />
              <input
                type="text"
                className="input text-xs font-mono flex-1"
                value={style.outlineColor}
                onChange={(e) => {
                  if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
                    update('outlineColor', e.target.value)
                  }
                }}
                aria-label="Outline color hex"
              />
            </div>
          </section>
        )}

        {/* Max width */}
        <section className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-xs text-text-muted">Max Width</label>
            <span className="text-xs text-text-muted">{style.maxWidth}%</span>
          </div>
          <input
            type="range"
            min={40}
            max={100}
            step={5}
            value={style.maxWidth}
            onChange={(e) => update('maxWidth', parseInt(e.target.value))}
            className="w-full accent-accent"
            aria-label="Max subtitle width"
          />
        </section>
      </div>
    </div>
  )
}
