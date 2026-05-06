'use client'
import { DownloadIcon, CloseIcon } from '@/components/icons'

interface ChordLine {
  lyrics: string
  chords: string[]
}

interface Section {
  name: string
  lines: ChordLine[]
}

interface ChartData {
  sections: Section[]
  key?: string
  tempo?: string
  feel?: string
}

interface SheetMusicProps {
  chart?: ChartData
  chords?: string[]
  title?: string
  onClose?: () => void
  // Legacy props (ignored now)
  notation?: string
}

export default function SheetMusic({ chart, chords, title, onClose }: SheetMusicProps) {
  if (!chart || !chart.sections) {
    return (
      <div style={{
        padding: '40px 20px', textAlign: 'center',
        color: 'var(--text-muted)', fontSize: 14,
      }}>
        코드 차트 데이터가 없습니다
      </div>
    )
  }

  const handleDownloadTxt = () => {
    let text = `${title || '무제'} — 코드 차트\n`
    if (chart.key) text += `Key: ${chart.key}\n`
    if (chart.tempo) text += `Tempo: ${chart.tempo}\n`
    if (chart.feel) text += `Feel: ${chart.feel}\n`
    text += '\n'

    for (const section of chart.sections) {
      text += `[${section.name}]\n`
      for (const line of section.lines) {
        const chordStr = line.chords.join('  ')
        text += `${chordStr}\n${line.lyrics}\n\n`
      }
    }

    text += '\n---\nAI 뮤직 스튜디오에서 제작'

    const blob = new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${title || 'chord-chart'}.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const sectionColors: Record<string, string> = {
    'Verse': 'rgba(139,92,246,0.1)',
    'Chorus': 'rgba(236,72,153,0.1)',
    'Bridge': 'rgba(34,211,238,0.1)',
    'Outro': 'rgba(251,191,36,0.1)',
    'Intro': 'rgba(74,222,128,0.1)',
    'Pre-Chorus': 'rgba(251,146,60,0.1)',
  }

  const getSectionColor = (name: string) => {
    for (const key of Object.keys(sectionColors)) {
      if (name.toLowerCase().includes(key.toLowerCase())) return sectionColors[key]
    }
    return 'rgba(139,92,246,0.06)'
  }

  const sectionBorderColors: Record<string, string> = {
    'Verse': 'rgba(139,92,246,0.2)',
    'Chorus': 'rgba(236,72,153,0.2)',
    'Bridge': 'rgba(34,211,238,0.2)',
    'Outro': 'rgba(251,191,36,0.2)',
    'Intro': 'rgba(74,222,128,0.2)',
    'Pre-Chorus': 'rgba(251,146,60,0.2)',
  }

  const getSectionBorder = (name: string) => {
    for (const key of Object.keys(sectionBorderColors)) {
      if (name.toLowerCase().includes(key.toLowerCase())) return sectionBorderColors[key]
    }
    return 'rgba(139,92,246,0.12)'
  }

  return (
    <div
      className="fade-in-up"
      style={{
        marginTop: 16,
        borderRadius: 20,
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        backdropFilter: 'blur(16px)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(236,72,153,0.04) 100%)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 20 }}>🎸</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>
              코드 차트 — {title || '무제'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
              {chart.key && `Key: ${chart.key}`}
              {chart.tempo && ` · ${chart.tempo}`}
              {chart.feel && ` · ${chart.feel}`}
            </div>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--glass-border)',
              borderRadius: 10,
              padding: '6px 8px',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex', alignItems: 'center',
            }}
          >
            <CloseIcon size={16} />
          </button>
        )}
      </div>

      {/* Chord chart sections */}
      <div style={{ padding: '16px 16px 8px' }}>
        {chart.sections.map((section, si) => (
          <div
            key={si}
            style={{
              marginBottom: 16,
              borderRadius: 14,
              background: getSectionColor(section.name),
              border: `1px solid ${getSectionBorder(section.name)}`,
              overflow: 'hidden',
            }}
          >
            {/* Section header */}
            <div style={{
              padding: '8px 14px',
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--text-sec)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              borderBottom: `1px solid ${getSectionBorder(section.name)}`,
            }}>
              {section.name}
            </div>

            {/* Lines */}
            <div style={{ padding: '12px 14px' }}>
              {section.lines.map((line, li) => (
                <div key={li} style={{ marginBottom: li < section.lines.length - 1 ? 14 : 0 }}>
                  {/* Chords */}
                  <div style={{
                    display: 'flex',
                    gap: 12,
                    marginBottom: 4,
                    flexWrap: 'wrap',
                  }}>
                    {line.chords.map((chord, ci) => (
                      <span
                        key={ci}
                        style={{
                          fontSize: 15,
                          fontWeight: 800,
                          color: '#a78bfa',
                          fontFamily: "'SF Mono', 'Fira Code', monospace",
                          letterSpacing: '0.02em',
                          minWidth: 32,
                        }}
                      >
                        {chord}
                      </span>
                    ))}
                  </div>
                  {/* Lyrics */}
                  <div style={{
                    fontSize: 13,
                    color: 'var(--text)',
                    lineHeight: 1.6,
                    opacity: 0.85,
                  }}>
                    {line.lyrics}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* All chords summary */}
      {chords && chords.length > 0 && (
        <div style={{
          padding: '12px 20px 16px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div style={{
            fontSize: 12, fontWeight: 600, color: 'var(--text-muted)',
            marginBottom: 8,
          }}>
            🎹 사용된 코드
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {chords.map((chord, i) => (
              <span
                key={i}
                style={{
                  padding: '6px 14px',
                  borderRadius: 10,
                  background: 'linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(236,72,153,0.08) 100%)',
                  border: '1px solid rgba(139,92,246,0.2)',
                  color: '#c4b5fd',
                  fontSize: 14,
                  fontWeight: 700,
                  fontFamily: "'SF Mono', 'Fira Code', monospace",
                }}
              >
                {chord}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Download button */}
      <div style={{
        padding: '12px 20px 16px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
      }}>
        <button
          onClick={handleDownloadTxt}
          style={{
            width: '100%', padding: '12px',
            borderRadius: 12, border: 'none',
            background: 'var(--primary-gradient)',
            color: 'white',
            fontSize: 13, fontWeight: 600,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            boxShadow: '0 4px 16px rgba(139,92,246,0.3)',
          }}
        >
          <DownloadIcon size={15} />
          코드 차트 다운로드
        </button>
      </div>
    </div>
  )
}
