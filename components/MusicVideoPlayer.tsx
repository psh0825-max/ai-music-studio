'use client'
import { useRef, useState } from 'react'

interface MusicVideoPlayerProps {
  videoUrl: string
  title: string
  onClose?: () => void
  onDownload?: () => void
}

export default function MusicVideoPlayer({ videoUrl, title, onClose, onDownload }: MusicVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const handleFullscreen = () => {
    const el = videoRef.current
    if (!el) return
    if (document.fullscreenElement) {
      document.exitFullscreen()
      setIsFullscreen(false)
    } else {
      el.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {})
    }
  }

  const handleShare = async () => {
    const text = `🎬 "${title}" 뮤직비디오\n🎵 AI 뮤직 스튜디오로 만든 MV\n${window.location.href}`
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} - AI 뮤직비디오`, text })
      } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(text)
    }
  }

  return (
    <div
      className="fade-in-up"
      style={{
        borderRadius: 20,
        overflow: 'hidden',
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        backdropFilter: 'blur(16px)',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 14,
          fontWeight: 600,
          color: 'var(--text)',
        }}>
          <span>🎬</span>
          뮤직비디오
        </div>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--glass-border)',
              borderRadius: 8,
              padding: '4px 10px',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              fontSize: 12,
            }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Video */}
      <div style={{ position: 'relative', background: '#000' }}>
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          playsInline
          style={{
            width: '100%',
            display: 'block',
            maxHeight: '50vh',
            objectFit: 'contain',
          }}
        />
      </div>

      {/* Controls */}
      <div style={{
        padding: '14px 18px',
        display: 'flex',
        gap: 8,
      }}>
        {onDownload && (
          <button
            onClick={onDownload}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: 12,
              background: 'var(--primary-gradient-subtle)',
              border: '1px solid rgba(139,92,246,0.15)',
              color: 'var(--primary-dark)',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              transition: 'all 0.2s',
            }}
          >
            ⬇️ MP4 다운로드
          </button>
        )}
        <button
          onClick={handleFullscreen}
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid var(--glass-border)',
            color: 'var(--text-sec)',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            transition: 'all 0.2s',
          }}
        >
          {isFullscreen ? '⊠' : '⛶'} 전체화면
        </button>
        <button
          onClick={handleShare}
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: 'rgba(34,211,238,0.08)',
            border: '1px solid rgba(34,211,238,0.15)',
            color: 'var(--neon)',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            transition: 'all 0.2s',
          }}
        >
          📤
        </button>
      </div>
    </div>
  )
}
