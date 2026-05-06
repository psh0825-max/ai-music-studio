'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'
import AudioPlayer from '@/components/AudioPlayer'
import LyricsSync from '@/components/LyricsSync'
import { SongHistory } from '@/lib/constants'
import {
  MusicIcon, ClockIcon, TrashIcon, DownloadIcon, ChevronDownIcon, ShareIcon,
} from '@/components/icons'

const SheetMusic = dynamic(() => import('@/components/SheetMusic'), { ssr: false })

interface HistorySectionProps {
  history: SongHistory[]
  user: { id: string } | null
  userId?: string
  onDelete: (id: string) => void
  onTabChange: (tab: 'create') => void
  formatDate: (ts: number) => string

  // Sheet music
  onGenerateSheetMusic: (title: string, lyrics: string, genre: string, mood: string, notation?: string, songId?: string) => void
  showSheetMusic: boolean
  sheetMusicLoading: boolean
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  chartData: any
  sheetChords: string[]
  setShowSheetMusic: (v: boolean) => void
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setChartData: (v: any) => void

  // Loading state
  loadingId: string | null
  loadingType: string | null
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const } },
}

export default function HistorySection(props: HistorySectionProps) {
  const {
    history, user, userId, onDelete, onTabChange, formatDate,
    onGenerateSheetMusic, showSheetMusic, sheetMusicLoading,
    chartData, sheetChords, setShowSheetMusic, setChartData,
    loadingId, loadingType,
  } = props

  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [historyPlayerTime, setHistoryPlayerTime] = useState(0)
  const [historyPlayerDuration, setHistoryPlayerDuration] = useState(0)
  const [historyPlayerPlaying, setHistoryPlayerPlaying] = useState(false)
  const [historyPlayingSongId, setHistoryPlayingSongId] = useState<string | null>(null)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 20, textAlign: 'center' }}
      >
        <h2 style={{
          fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 8,
        }}>
          🕛 히스토리
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-sec)' }}>
          이전에 생성한 음악들을 확인하세요
        </p>
      </motion.div>

      {history.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          style={{
            padding: '60px 16px', textAlign: 'center', color: 'var(--text-muted)',
          }}
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'var(--glass-bg)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
              border: '2px solid var(--glass-border)',
            }}
          >
            <MusicIcon size={32} color="var(--text-muted)" />
          </motion.div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
            아직 만든 곡이 없어요 🎵
          </div>
          <div style={{ fontSize: 14, lineHeight: 1.6 }}>
            {user ? '첫 번째 음악을 만들어보세요!' : '로그인하면 기록이 저장됩니다'}
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => onTabChange('create')}
            style={{
              marginTop: 20, padding: '12px 24px', borderRadius: 12, border: 'none',
              background: 'var(--primary-gradient)', color: 'white',
              fontSize: 14, fontWeight: 600, cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(139,92,246,0.3)',
            }}
          >
            음악 만들기
          </motion.button>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          {history.map((song) => {
            const isExpanded = expandedId === song.id
            return (
              <motion.div
                key={song.id}
                variants={cardVariants}
                layout
                className="glass-card"
                style={{
                  padding: '16px',
                  background: song.audioUrl
                    ? 'linear-gradient(135deg, rgba(139,92,246,0.04) 0%, rgba(236,72,153,0.03) 100%)'
                    : 'var(--glass-bg)',
                  cursor: 'pointer',
                  borderRadius: 16,
                }}
                onClick={() => setExpandedId(isExpanded ? null : song.id)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                  {/* Album art */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      width: 64, height: 64, borderRadius: 16,
                      background: song.instrumental
                          ? 'linear-gradient(135deg, #EC4899 0%, #F97316 100%)'
                          : 'var(--primary-gradient)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: '0 4px 20px rgba(139,92,246,0.2)',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <MusicIcon size={24} color="white" strokeWidth={1.5} />
                  </motion.div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 16, fontWeight: 700, color: 'var(--text)',
                      marginBottom: 6, overflow: 'hidden',
                      textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {song.title}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                      {[song.genre, song.mood, song.theme].filter(Boolean).map((tag, i) => (
                        <span key={i} style={{
                          background: 'var(--primary-gradient-subtle)',
                          border: '1px solid rgba(139,92,246,0.15)',
                          padding: '3px 10px', borderRadius: 12,
                          fontSize: 11, fontWeight: 500, color: 'var(--primary-dark)',
                        }}>
                          {tag}
                        </span>
                      ))}
                      {song.instrumental && (
                        <span style={{
                          background: 'rgba(236,72,153,0.1)',
                          border: '1px solid rgba(236,72,153,0.15)',
                          padding: '3px 10px', borderRadius: 12,
                          color: 'var(--accent2)', fontSize: 11, fontWeight: 500,
                        }}>
                          반주
                        </span>
                      )}
                    </div>

                    <div style={{
                      fontSize: 12, color: 'var(--text-muted)',
                      display: 'flex', alignItems: 'center', gap: 8,
                    }}>
                      <ClockIcon size={12} />
                      {formatDate(song.createdAt)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <motion.span
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <ChevronDownIcon size={16} />
                    </motion.span>
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={(e) => { e.stopPropagation(); onDelete(song.id) }}
                      style={{
                        background: 'rgba(248,113,113,0.1)',
                        border: '1px solid rgba(248,113,113,0.15)',
                        borderRadius: 10, padding: 8,
                        color: 'var(--red)', cursor: 'pointer',
                        minHeight: 36, minWidth: 36,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <TrashIcon size={16} />
                    </motion.button>
                  </div>
                </div>

                {/* Expanded content */}
                <AnimatePresence>
                  {isExpanded && song.audioUrl && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      style={{ overflow: 'hidden' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div style={{ marginTop: 16 }}>
                        <AudioPlayer
                          src={song.audioUrl}
                          songId={song.id}
                          title={song.title}
                          onTimeUpdate={(t, d) => {
                            setHistoryPlayerTime(t)
                            setHistoryPlayerDuration(d)
                            setHistoryPlayingSongId(song.id)
                          }}
                          onPlayStateChange={(p) => {
                            setHistoryPlayerPlaying(p)
                            if (p) setHistoryPlayingSongId(song.id)
                          }}
                        />

                        {/* Lyrics sync for history */}
                        {song.lyrics && !song.instrumental && historyPlayingSongId === song.id && historyPlayerPlaying && (
                          <div style={{ marginTop: 12 }}>
                            <LyricsSync
                              lyrics={song.lyrics}
                              currentTime={historyPlayerTime}
                              duration={historyPlayerDuration}
                              isPlaying={historyPlayerPlaying}
                              audioUrl={song.audioUrl}
                              songId={song.id}
                            />
                          </div>
                        )}

                        {/* Action buttons grid */}
                        <div style={{
                          display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
                          gap: 8, marginTop: 16,
                        }}>
                          <motion.a
                            whileTap={{ scale: 0.95 }}
                            href={`/api/download?url=${encodeURIComponent(song.audioUrl)}&title=${encodeURIComponent(song.title || 'ai-music')}`}
                            download
                            style={{
                              padding: '12px 16px', borderRadius: 12,
                              background: 'var(--primary-gradient-subtle)',
                              border: '1px solid rgba(139,92,246,0.2)',
                              color: 'var(--primary-dark)', fontSize: 13, fontWeight: 600,
                              textDecoration: 'none',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                              minHeight: 44,
                            }}
                          >
                            <DownloadIcon size={16} /> MP3
                          </motion.a>

                          {song.lyrics && (
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              onClick={(e) => {
                                e.stopPropagation()
                                const text = `${song.title || '무제'}\n\n${song.lyrics}\n\n---\n장르: ${song.genre || ''}\n분위기: ${song.mood || ''}\nSongbit에서 제작`
                                const blob = new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' })
                                const a = document.createElement('a')
                                a.href = URL.createObjectURL(blob)
                                a.download = `${song.title || 'lyrics'}.txt`
                                a.click()
                                URL.revokeObjectURL(a.href)
                              }}
                              style={{
                                padding: '12px 16px', borderRadius: 12,
                                background: 'rgba(34,211,238,0.08)',
                                border: '1px solid rgba(34,211,238,0.15)',
                                color: 'var(--neon)', fontSize: 13, fontWeight: 600,
                                cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                                minHeight: 44,
                              }}
                            >
                              <DownloadIcon size={16} /> 가사
                            </motion.button>
                          )}

                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => {
                              e.stopPropagation()
                              e.preventDefault()
                              onGenerateSheetMusic(
                                song.title, song.lyrics || '', song.genre, song.mood, song.abcNotation, song.id
                              )
                            }}
                            disabled={loadingId === song.id && loadingType === 'sheet'}
                            style={{
                              padding: '12px 16px', borderRadius: 12,
                              background: (loadingId === song.id && loadingType === 'sheet')
                                ? 'rgba(139,92,246,0.2)'
                                : 'var(--primary-gradient-subtle)',
                              border: '1px solid rgba(139,92,246,0.2)',
                              color: 'var(--primary-dark)', fontSize: 13, fontWeight: 600,
                              cursor: (loadingId === song.id && loadingType === 'sheet') ? 'wait' : 'pointer',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                              minHeight: 44,
                              gridColumn: song.lyrics ? 'span 1' : 'span 2',
                              opacity: (loadingId === song.id && loadingType === 'sheet') ? 0.7 : 1,
                            }}
                          >
                            {(loadingId === song.id && loadingType === 'sheet') ? (
                              <><span style={{ animation: 'pulse 1.5s ease-in-out infinite' }}>⏳</span> 악보 생성 중...</>
                            ) : (
                              <>🎼 {song.abcNotation ? '악보' : '악보 생성'}</>
                            )}
                          </motion.button>

                          {/* 공유 */}
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={async (e) => {
                              e.stopPropagation()
                              const shareUrl = `${window.location.origin}/share/${song.id}`
                              const shareText = `\uD83C\uDFB5 "${song.title}" | ${[song.genre, song.mood].filter(Boolean).join(' \u00B7 ')}\n\n\uD83C\uDFA4 AI\uAC00 \uB9CC\uB4E0 \uACE1\uC744 \uB4E4\uC5B4\uBCF4\uC138\uC694!\n\uD83D\uDC49 ${shareUrl}`
                              try {
                                // Save share data
                                await fetch('/api/share', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    songId: song.id, title: song.title,
                                    genre: song.genre, mood: song.mood,
                                    lyrics: song.lyrics, audioUrl: song.audioUrl,
                                  }),
                                })
                                if (navigator.share) {
                                  await navigator.share({ title: song.title, text: shareText })
                                } else {
                                  await navigator.clipboard.writeText(shareText)
                                  alert('\uB9C1\uD06C\uAC00 \uBCF5\uC0AC\uB418\uC5C8\uC5B4\uC694!')
                                }
                              } catch { /* cancelled */ }
                            }}
                            style={{
                              padding: '12px 16px', borderRadius: 12,
                              background: 'rgba(34,211,238,0.08)',
                              border: '1px solid rgba(34,211,238,0.12)',
                              color: 'var(--neon)', fontSize: 13, fontWeight: 600,
                              cursor: 'pointer',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                              minHeight: 44,
                            }}
                          >
                            <ShareIcon size={16} /> 공유
                          </motion.button>
                        </div>

                        {/* Inline sheet music */}
                        {showSheetMusic && chartData && loadingId === null && (
                          <div style={{ marginTop: 16 }}>
                            <SheetMusic
                              chart={chartData}
                              chords={sheetChords}
                              title={song.title}
                              onClose={() => { setShowSheetMusic(false); setChartData(null) }}
                            />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </motion.div>
  )
}
