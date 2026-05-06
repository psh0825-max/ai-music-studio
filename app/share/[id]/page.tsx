'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

interface SharedSong {
  title: string
  genre: string
  mood: string
  audioUrl: string
  imageUrl: string
  lyrics: string
  createdAt: number
}

export default function SharePage() {
  const { id } = useParams()
  const [song, setSong] = useState<SharedSong | null>(null)
  const [loading, setLoading] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (!id) return
    fetch(`/api/share/${id}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => { setSong(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  useEffect(() => {
    return () => { audio?.pause() }
  }, [audio])

  const togglePlay = () => {
    if (!song) return
    if (audio) {
      if (playing) { audio.pause(); setPlaying(false) }
      else { audio.play(); setPlaying(true) }
    } else {
      const a = new Audio(`/api/download?stream=1&url=${encodeURIComponent(song.audioUrl)}`)
      a.onended = () => setPlaying(false)
      a.play()
      setAudio(a)
      setPlaying(true)
    }
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f', color: '#fff' }}>
      <div style={{ fontSize: 20 }}>불러오는 중...</div>
    </div>
  )

  if (!song) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f', color: '#fff', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 48 }}>🎵</div>
      <div style={{ fontSize: 20 }}>곡을 찾을 수 없습니다</div>
      <a href="/" style={{ color: '#a855f7', fontSize: 14, textDecoration: 'none' }}>Songbit에서 나만의 곡 만들기 →</a>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #1a103a 0%, #0a0a0f 50%)', color: '#fff', padding: '40px 20px' }}>
      <div style={{ maxWidth: 420, margin: '0 auto' }}>
        {/* Album Art */}
        <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', marginBottom: 24, boxShadow: '0 20px 60px rgba(168,85,247,0.3)' }}>
          {song.imageUrl ? (
            <img src={song.imageUrl} alt={song.title} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', aspectRatio: '1', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80 }}>
              🎵
            </div>
          )}
          {/* Play overlay */}
          <button
            onClick={togglePlay}
            style={{
              position: 'absolute', bottom: 16, right: 16,
              width: 56, height: 56, borderRadius: '50%',
              background: 'rgba(168,85,247,0.9)', border: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', fontSize: 24, color: '#fff',
              boxShadow: '0 4px 20px rgba(168,85,247,0.5)',
              transition: 'transform 0.2s',
            }}
          >
            {playing ? '⏸' : '▶'}
          </button>
        </div>

        {/* Song Info */}
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 8px', lineHeight: 1.3 }}>{song.title}</h1>
        <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 24 }}>
          {[song.genre, song.mood].filter(Boolean).join(' · ')}
        </div>

        {/* Lyrics */}
        {song.lyrics && (
          <div style={{
            background: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: '20px',
            marginBottom: 24, maxHeight: 300, overflow: 'auto',
            fontSize: 14, lineHeight: 1.8, color: 'rgba(255,255,255,0.8)',
            whiteSpace: 'pre-wrap',
          }}>
            {song.lyrics}
          </div>
        )}

        {/* CTA */}
        <a
          href="/"
          style={{
            display: 'block', textAlign: 'center', padding: '16px',
            background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
            borderRadius: 14, color: '#fff', textDecoration: 'none',
            fontWeight: 600, fontSize: 16,
            boxShadow: '0 4px 20px rgba(168,85,247,0.4)',
          }}
        >
          🎵 Songbit에서 나만의 곡 만들기
        </a>

        {/* Footer */}
        <div style={{ textAlign: 'center', marginTop: 32, fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>
          © 2026 LightOn Plus Lab · Songbit
        </div>
      </div>
    </div>
  )
}
