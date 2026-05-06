'use client'
import { useRef, useState, useEffect, useCallback } from 'react'
import { PlayIcon, PauseIcon, SettingsIcon } from './icons'
import { getAudioBlob, downloadAndSaveAudio } from '@/lib/storage'

interface AudioPlayerProps {
  src: string        // original audio URL
  songId?: string    // for IndexedDB lookup
  title?: string
  imageUrl?: string
  onBlobReady?: (blob: Blob) => void
  onTimeUpdate?: (currentTime: number, duration: number) => void
  onPlayStateChange?: (isPlaying: boolean) => void
}

export default function AudioPlayer({ src, songId, title, imageUrl, onBlobReady, onTimeUpdate, onPlayStateChange }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const blobUrlRef = useRef<string | null>(null)
  const [playing, _setPlaying] = useState(false)
  const setPlaying = (v: boolean) => {
    _setPlaying(v)
    if (onPlayStateChange) onPlayStateChange(v)
  }
  const [currentTime, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [volume, setVolume] = useState(1)
  const [isDragging, setIsDragging] = useState(false)
  const [bars] = useState(() => Array.from({ length: 56 }, () => 6 + Math.random() * 28))

  // Reset on src change
  useEffect(() => {
    setPlaying(false)
    setCurrent(0)
    setDuration(0)
    setError(null)
    setReady(false)
    setLoading(false)
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
      blobUrlRef.current = null
    }
  }, [src])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
    }
  }, [])

  // Audio events
  useEffect(() => {
    const a = audioRef.current
    if (!a) return
    const onMeta = () => { if (isFinite(a.duration) && a.duration > 0) setDuration(a.duration) }
    const onTime = () => {
      if (!isDragging) setCurrent(a.currentTime)
      if (isFinite(a.duration) && a.duration > 0) setDuration(a.duration)
      if (onTimeUpdate && isFinite(a.duration)) onTimeUpdate(a.currentTime, a.duration)
    }
    const onEnd = () => setPlaying(false)
    const onCanPlay = () => { setLoading(false); setReady(true); if (isFinite(a.duration) && a.duration > 0) setDuration(a.duration) }
    const onErr = () => { setError('오디오를 재생할 수 없습니다'); setLoading(false) }

    a.addEventListener('loadedmetadata', onMeta)
    a.addEventListener('timeupdate', onTime)
    a.addEventListener('ended', onEnd)
    a.addEventListener('canplay', onCanPlay)
    a.addEventListener('error', onErr)
    return () => {
      a.removeEventListener('loadedmetadata', onMeta)
      a.removeEventListener('timeupdate', onTime)
      a.removeEventListener('ended', onEnd)
      a.removeEventListener('canplay', onCanPlay)
      a.removeEventListener('error', onErr)
    }
  }, [isDragging])

  // Load and play
  const loadAndPlay = useCallback(async () => {
    const a = audioRef.current
    if (!a || !src) return

    setLoading(true)
    setError(null)

    try {
      let blob: Blob | null = null

      // 1. Try IndexedDB first (instant, offline)
      if (songId) {
        blob = await getAudioBlob(songId)
      }

      // 2. Fallback: download via proxy and save
      if (!blob) {
        // Proxy external URLs to avoid CORS
        const proxyUrl = src.startsWith('/') ? src : `/api/download?stream=1&url=${encodeURIComponent(src)}`
        blob = await downloadAndSaveAudio(proxyUrl, songId || 'temp')
        if (blob && onBlobReady) onBlobReady(blob)
      }

      // Create object URL
      if (blob) {
        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
        const blobUrl = URL.createObjectURL(blob)
        blobUrlRef.current = blobUrl
        a.src = blobUrl
        a.load()

        // Wait for canplay
        await new Promise<void>((resolve, reject) => {
          const onReady = () => { a.removeEventListener('canplay', onReady); a.removeEventListener('error', onFail); resolve() }
          const onFail = () => { a.removeEventListener('canplay', onReady); a.removeEventListener('error', onFail); reject(new Error('재생 준비 실패')) }
          a.addEventListener('canplay', onReady)
          a.addEventListener('error', onFail)
        })

        await a.play()
        setPlaying(true)
      } else {
        throw new Error('오디오 파일 로드 실패')
      }
      setLoading(false)
    } catch (err) {
      const msg = err instanceof Error ? err.message : '재생 실패'
      setError(msg.includes('503') || msg.includes('준비 실패')
        ? '오디오 URL이 만료되었습니다. 곡을 다시 생성해주세요.'
        : msg)
      setLoading(false)
    }
  }, [src, songId, onBlobReady])

  const toggle = async () => {
    const a = audioRef.current
    if (!a) return

    if (playing) {
      a.pause()
      setPlaying(false)
      return
    }

    if (ready && blobUrlRef.current) {
      // Already loaded, just play
      try {
        await a.play()
        setPlaying(true)
      } catch {
        setError('재생할 수 없습니다')
      }
    } else {
      // First time — load then play
      await loadAndPlay()
    }
  }

  const seekFromEvent = useCallback((e: MouseEvent | TouchEvent | React.MouseEvent | React.TouchEvent) => {
    const a = audioRef.current
    const el = progressRef.current
    if (!a || !el || !duration) return
    const rect = el.getBoundingClientRect()
    const cx = 'touches' in e ? ((e as TouchEvent).touches[0]?.clientX ?? (e as TouchEvent).changedTouches[0]?.clientX) : (e as MouseEvent).clientX
    const pct = Math.max(0, Math.min(1, (cx - rect.left) / rect.width))
    a.currentTime = pct * duration
    setCurrent(pct * duration)
  }, [duration])

  const startSeek = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!duration) return
    setIsDragging(true)
    seekFromEvent(e as unknown as MouseEvent)
    const move = (ev: MouseEvent | TouchEvent) => seekFromEvent(ev)
    const end = () => { setIsDragging(false); window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', end); window.removeEventListener('touchmove', move); window.removeEventListener('touchend', end) }
    window.addEventListener('mousemove', move); window.addEventListener('mouseup', end)
    window.addEventListener('touchmove', move); window.addEventListener('touchend', end)
  }

  const fmt = (s: number) => {
    if (!s || !isFinite(s)) return '0:00'
    return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`
  }

  const pct = duration ? (currentTime / duration) * 100 : 0
  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2]

  return (
    <div
      className="glass-card"
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: imageUrl && playing 
          ? 'rgba(0,0,0,0.4)' 
          : 'var(--glass-bg)',
        border: playing ? '1px solid rgba(139,92,246,0.3)' : '1px solid var(--glass-border)',
        boxShadow: playing 
          ? '0 8px 40px rgba(139,92,246,0.2), 0 0 0 1px rgba(139,92,246,0.1)' 
          : '0 4px 20px rgba(0,0,0,0.1)',
      }}
    >
      <audio ref={audioRef} preload="none" />

      {/* Background album art blur */}
      {imageUrl && playing && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${imageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(20px) brightness(0.3) saturate(1.2)',
            transform: 'scale(1.1)',
            zIndex: 0,
          }}
        />
      )}

      {/* Content overlay */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header with album art and title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px 0' }}>
          <div style={{
            width: 64, 
            height: 64, 
            borderRadius: 16, 
            flexShrink: 0,
            background: imageUrl ? `url(${imageUrl}) center/cover` : 'var(--primary-gradient)',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            boxShadow: playing 
              ? '0 8px 32px rgba(139,92,246,0.4), 0 0 0 3px rgba(255,255,255,0.1)' 
              : '0 4px 16px rgba(0,0,0,0.2)',
            position: 'relative', 
            overflow: 'hidden',
            border: playing ? '2px solid rgba(255,255,255,0.2)' : 'none',
            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            transform: playing ? 'scale(1.05)' : 'scale(1)',
          }}>
            {!imageUrl && (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.9 }}>
                <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
              </svg>
            )}
            {playing && (
              <div style={{
                position: 'absolute', 
                inset: 0, 
                background: 'rgba(0,0,0,0.4)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: 3,
                borderRadius: 16,
              }}>
                {[0, 0.2, 0.4, 0.6].map((delay, i) => (
                  <div key={i} style={{
                    width: 3,
                    height: 20,
                    background: 'white',
                    borderRadius: 2,
                    animation: `waveBar 1.2s ${delay}s ease-in-out infinite`,
                    transformOrigin: 'center',
                  }} />
                ))}
              </div>
            )}
            
            {/* Subtle rotation animation when playing */}
            {playing && imageUrl && (
              <div style={{
                position: 'absolute',
                inset: -2,
                border: '2px solid transparent',
                borderTopColor: 'rgba(255,255,255,0.3)',
                borderRadius: '50%',
                animation: 'spin 8s linear infinite',
              }} />
            )}
          </div>
          
          {title && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 16,
                fontWeight: 700,
                color: imageUrl && playing ? 'white' : 'var(--text)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                marginBottom: 4,
                textShadow: imageUrl && playing ? '0 1px 3px rgba(0,0,0,0.5)' : 'none',
              }}>
                {title}
              </div>
              <div style={{
                fontSize: 13,
                color: imageUrl && playing ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
                textShadow: imageUrl && playing ? '0 1px 2px rgba(0,0,0,0.5)' : 'none',
              }}>
                Songbit
              </div>
            </div>
          )}
        </div>

        {error && (
          <div style={{
            margin: '12px 24px 0',
            padding: '12px 16px',
            background: 'rgba(248,113,113,0.1)',
            border: '1px solid rgba(248,113,113,0.2)',
            borderRadius: 12,
            fontSize: 13,
            color: 'var(--red)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}>
            <span style={{ fontSize: 16 }}>⚠️</span>
            {error}
          </div>
        )}

        {/* Enhanced Waveform */}
        <div style={{ padding: '18px 24px 0' }}>
          <div ref={progressRef} onMouseDown={startSeek} onTouchStart={startSeek}
            style={{
              height: 50,
              cursor: duration ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              position: 'relative',
              touchAction: 'none',
              padding: '8px 0',
            }}>
            {bars.map((h, i) => {
              const bp = (i / bars.length) * 100
              const played = bp <= pct
              const isNearCursor = Math.abs(bp - pct) < 4
              const barHeight = playing && isNearCursor ? Math.min(h * 1.4, 42) : h
              
              return (
                <div key={i} style={{
                  flex: 1,
                  height: barHeight,
                  borderRadius: 2,
                  background: played
                    ? (imageUrl && playing 
                        ? 'linear-gradient(to top, rgba(255,255,255,0.9), rgba(255,255,255,0.7))'
                        : 'linear-gradient(to top, var(--primary), var(--accent2))')
                    : (imageUrl && playing
                        ? 'rgba(255,255,255,0.2)'
                        : 'rgba(255,255,255,0.1)'),
                  transition: playing ? 'height 0.2s ease, background 0.15s' : 'background 0.2s',
                  opacity: played ? 1 : 0.6,
                  boxShadow: played && isNearCursor 
                    ? '0 2px 8px rgba(139,92,246,0.3)' 
                    : 'none',
                }} />
              )
            })}
            
            {duration > 0 && (
              <div style={{
                position: 'absolute',
                left: `${pct}%`,
                top: '50%',
                transform: 'translate(-50%,-50%)',
                width: isDragging ? 16 : 12,
                height: isDragging ? 16 : 12,
                borderRadius: '50%',
                background: imageUrl && playing 
                  ? 'white' 
                  : 'linear-gradient(135deg, var(--primary), var(--accent2))',
                boxShadow: isDragging
                  ? '0 0 20px rgba(139,92,246,0.6), 0 0 0 4px rgba(255,255,255,0.2)'
                  : '0 0 12px rgba(139,92,246,0.4), 0 0 0 2px rgba(255,255,255,0.1)',
                zIndex: 10,
                pointerEvents: 'none',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                border: '2px solid rgba(255,255,255,0.3)',
              }} />
            )}
          </div>
          
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 8,
          }}>
            <span style={{
              fontSize: 12,
              color: imageUrl && playing ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
              fontWeight: 500,
              fontVariantNumeric: 'tabular-nums',
              textShadow: imageUrl && playing ? '0 1px 2px rgba(0,0,0,0.5)' : 'none',
            }}>
              {fmt(currentTime)}
            </span>
            <span style={{
              fontSize: 12,
              color: imageUrl && playing ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
              fontWeight: 500,
              fontVariantNumeric: 'tabular-nums',
              textShadow: imageUrl && playing ? '0 1px 2px rgba(0,0,0,0.5)' : 'none',
            }}>
              {fmt(duration)}
            </span>
          </div>
        </div>

        {/* Enhanced Controls */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px 24px 20px',
          gap: 20,
        }}>
          {/* Settings button */}
          <button
            onClick={() => setShowControls(!showControls)}
            style={{
              background: showControls
                ? 'rgba(139,92,246,0.15)'
                : (imageUrl && playing ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)'),
              border: showControls ? '1px solid rgba(139,92,246,0.3)' : '1px solid transparent',
              borderRadius: 12,
              padding: 10,
              cursor: 'pointer',
              color: showControls
                ? 'var(--primary)'
                : (imageUrl && playing ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)'),
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              minHeight: 44,
              minWidth: 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <SettingsIcon size={18} />
          </button>

          {/* Enhanced play button */}
          <button
            onClick={toggle}
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: loading 
                ? 'var(--glass-bg)' 
                : 'var(--primary-gradient)',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: playing
                ? '0 8px 32px rgba(139,92,246,0.4), 0 0 0 3px rgba(139,92,246,0.1)'
                : '0 6px 24px rgba(139,92,246,0.3)',
              transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              animation: playing ? 'pulseGlow 3s ease infinite' : 'none',
              transform: playing ? 'scale(1.05)' : 'scale(1)',
            }}
            onMouseDown={e => { e.currentTarget.style.transform = playing ? 'scale(1)' : 'scale(0.95)' }}
            onMouseUp={e => { e.currentTarget.style.transform = playing ? 'scale(1.05)' : 'scale(1)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = playing ? 'scale(1.05)' : 'scale(1)' }}
            onTouchStart={e => { e.currentTarget.style.transform = playing ? 'scale(1)' : 'scale(0.95)' }}
            onTouchEnd={e => { e.currentTarget.style.transform = playing ? 'scale(1.05)' : 'scale(1)' }}
          >
            {loading ? (
              <div style={{
                width: 28,
                height: 28,
                border: '3px solid rgba(139,92,246,0.3)',
                borderTopColor: 'var(--primary)',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
              }} />
            ) : playing ? (
              <PauseIcon size={28} color="white" strokeWidth={2} />
            ) : (
              <PlayIcon size={28} color="white" strokeWidth={2} />
            )}
          </button>

          {/* Speed control */}
          <button
            onClick={() => {
              const i = speeds.indexOf(speed)
              const s = speeds[(i + 1) % speeds.length]
              setSpeed(s)
              if (audioRef.current) audioRef.current.playbackRate = s
            }}
            style={{
              background: speed !== 1
                ? 'rgba(139,92,246,0.15)'
                : (imageUrl && playing ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)'),
              border: speed !== 1 ? '1px solid rgba(139,92,246,0.3)' : '1px solid transparent',
              borderRadius: 12,
              padding: '8px 14px',
              cursor: 'pointer',
              color: speed !== 1
                ? 'var(--primary)'
                : (imageUrl && playing ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)'),
              fontSize: 13,
              fontWeight: 600,
              minHeight: 44,
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {speed}x
          </button>
        </div>

        {/* Enhanced volume controls */}
        {showControls && (
          <div
            className="fade-in"
            style={{
              margin: '0 20px 20px',
              padding: '16px 20px',
              background: imageUrl && playing
                ? 'rgba(0,0,0,0.3)'
                : 'rgba(255,255,255,0.04)',
              borderRadius: 16,
              border: '1px solid rgba(255,255,255,0.08)',
              backdropFilter: 'blur(12px)',
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}>
              <span style={{
                fontSize: 16,
                color: imageUrl && playing ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
              }}>
                🔊
              </span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={e => {
                  const v = parseFloat(e.target.value)
                  setVolume(v)
                  if (audioRef.current) audioRef.current.volume = v
                }}
                style={{
                  flex: 1,
                  accentColor: 'var(--primary)',
                }}
              />
              <span style={{
                fontSize: 12,
                color: imageUrl && playing ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
                width: 40,
                textAlign: 'right',
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
              }}>
                {Math.round(volume * 100)}%
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
