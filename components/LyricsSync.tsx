'use client'
import { useMemo } from 'react'

interface LyricsSyncProps {
  lyrics: string
  currentTime?: number
  duration?: number
  isPlaying?: boolean
  audioUrl?: string
  songId?: string
}

export default function LyricsSync({ lyrics }: LyricsSyncProps) {
  const lines = useMemo(() => {
    if (!lyrics) return []
    return lyrics.split('\n')
      .map(line => ({
        text: line.trim(),
        isSection: /^\[.*\]$/.test(line.trim()),
      }))
      .filter(l => l.text.length > 0)
  }, [lyrics])

  if (!lyrics || lines.length === 0) return null

  return (
    <div
      style={{
        maxHeight: 300,
        overflowY: 'auto',
        padding: '16px 20px',
        borderRadius: 16,
        background: 'rgba(0,0,0,0.3)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(139,92,246,0.1)',
        WebkitOverflowScrolling: 'touch',
      }}
    >
      {lines.map((line, i) => {
        if (line.isSection) {
          return (
            <div
              key={i}
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: 'rgba(139,92,246,0.7)',
                marginTop: i > 0 ? 14 : 0,
                marginBottom: 6,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              {line.text.replace(/[\[\]]/g, '')}
            </div>
          )
        }

        return (
          <div
            key={i}
            style={{
              fontSize: 14,
              fontWeight: 400,
              color: 'rgba(255,255,255,0.75)',
              padding: '4px 0',
              lineHeight: 1.7,
            }}
          >
            {line.text}
          </div>
        )
      })}
    </div>
  )
}
