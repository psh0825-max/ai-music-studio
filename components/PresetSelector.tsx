'use client'
import { useState } from 'react'
import { PRESETS } from '@/lib/constants'

interface PresetSelectorProps {
  genre: string
  mood: string
  theme: string
  onSelect: (preset: typeof PRESETS[number]) => void
}

const VISIBLE_COUNT = 6

const PRESET_IMAGES: Record<string, string> = {
  'worship': '/images/preset-worship.webp',
  'love-ballad': '/images/preset-love.webp',
  'breakup-song': '/images/preset-breakup.webp',
  'party-edm': '/images/preset-party.webp',
  'chill-lofi': '/images/preset-lofi.webp',
  'kids-song': '/images/preset-kids.webp',
  'lullaby': '/images/preset-lullaby.webp',
  'epic-cinematic': '/images/preset-epic.webp',
  'retro-citypop': '/images/preset-retro.webp',
  'hiphop-flex': '/images/preset-hiphop.webp',
  'healing-acoustic': '/images/preset-healing.webp',
  'graduation': '/images/preset-graduation.webp',
  'birthday': '/images/preset-birthday.webp',
  'wedding': '/images/preset-wedding.webp',
  'christmas': '/images/preset-christmas.webp',
  'trot-hit': '/images/preset-trot.webp',
}

export default function PresetSelector({ genre, mood, theme, onSelect }: PresetSelectorProps) {
  const [showAll, setShowAll] = useState(false)
  const visiblePresets = showAll ? PRESETS : PRESETS.slice(0, VISIBLE_COUNT)
  const activePreset = PRESETS.find(p => p.genre === genre && p.mood === mood && p.theme === theme)

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{
        fontSize: 12, fontWeight: 600, color: 'var(--text-sec)',
        marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6,
      }}>
        {'\u26A1 \uBE60\uB978 \uC2DC\uC791'}
        {activePreset && (
          <span style={{ fontSize: 11, fontWeight: 500, color: 'rgba(139,92,246,0.8)' }}>
            {'\u2014 '}{activePreset.label}
          </span>
        )}
      </div>
      <div style={{
        display: 'flex', gap: 6,
        overflowX: 'auto', overflowY: 'hidden',
        paddingBottom: 4,
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        WebkitOverflowScrolling: 'touch',
      }}>
        {visiblePresets.map(preset => {
          const active = genre === preset.genre && mood === preset.mood && theme === preset.theme
          const bgImage = PRESET_IMAGES[preset.id]
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelect(preset)}
              className="action-btn"
              style={{
                position: 'relative',
                padding: '7px 12px',
                borderRadius: 18,
                border: active ? '1.5px solid rgba(139,92,246,0.7)' : '1px solid rgba(139,92,246,0.12)',
                background: bgImage
                  ? `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.55)), url(${bgImage}) center/cover`
                  : active ? 'var(--primary-gradient)' : 'rgba(139,92,246,0.06)',
                color: bgImage ? 'white' : active ? 'white' : 'var(--text)',
                fontSize: 11,
                fontWeight: bgImage ? 700 : active ? 600 : 500,
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
                textShadow: bgImage ? '0 1px 3px rgba(0,0,0,0.6)' : 'none',
                flexShrink: 0,
                boxShadow: active ? '0 2px 12px rgba(139,92,246,0.3)' : bgImage ? '0 1px 4px rgba(0,0,0,0.2)' : 'none',
              }}
            >
              {preset.label}
            </button>
          )
        })}
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          style={{
            padding: '7px 12px',
            borderRadius: 18,
            border: '1px solid rgba(139,92,246,0.12)',
            background: 'transparent',
            color: 'var(--text-muted)',
            fontSize: 11,
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          {showAll ? '\uC811\uAE30 \u25B2' : `+${PRESETS.length - VISIBLE_COUNT}\uAC1C \uB354\uBCF4\uAE30 \u25BC`}
        </button>
      </div>
    </div>
  )
}
