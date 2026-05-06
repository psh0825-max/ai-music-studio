'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'
import AudioPlayer from '@/components/AudioPlayer'
import LyricsSync from '@/components/LyricsSync'
import FeedbackButtons from '@/components/FeedbackButtons'
import {
  DownloadIcon, ShareIcon, CopyIcon, EditIcon, CheckIcon,
  LyricsIcon, ChevronDownIcon,
} from '@/components/icons'

const SheetMusic = dynamic(() => import('@/components/SheetMusic'), { ssr: false })

interface ResultSectionProps {
  title: string
  lyrics: string
  audioUrl: string
  instrumental: boolean
  genreLabel: string
  moodLabel: string
  genreStyle: string
  moodStyle: string
  currentSongId: string
  userId?: string

  // Player state
  onTimeUpdate: (t: number, d: number) => void
  onPlayStateChange: (v: boolean) => void
  playerTime: number
  playerDuration: number
  playerPlaying: boolean

  // Lyrics editing
  editingLyrics: boolean
  editedLyrics: string
  editedTitle: string
  showLyrics: boolean
  setEditingLyrics: (v: boolean) => void
  setEditedLyrics: (v: string) => void
  setEditedTitle: (v: string) => void
  setShowLyrics: (v: boolean) => void
  onSaveLyricsEdit: () => void

  // Sheet music
  showSheetMusic: boolean
  sheetMusicLoading: boolean
  abcNotation: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  chartData: any
  sheetChords: string[]
  onGenerateSheetMusic: () => void
  setShowSheetMusic: (v: boolean) => void

  // MV
  mvLoading: boolean
  mvProgress: string
  mvVideoUrl: string
  showMvPlayer: boolean

  // Actions
  onShare: () => void
  onCopyLink: () => void
  onSimilarSong: () => void
  copiedLink: boolean
}

export default function ResultSection(props: ResultSectionProps) {
  const {
    title, lyrics, audioUrl, instrumental, genreLabel, moodLabel,
    currentSongId,
    onTimeUpdate, onPlayStateChange, playerTime, playerDuration, playerPlaying,
    editingLyrics, editedLyrics, editedTitle, showLyrics,
    setEditingLyrics, setEditedLyrics, setEditedTitle, setShowLyrics,
    onSaveLyricsEdit,
    showSheetMusic, sheetMusicLoading, abcNotation, chartData, sheetChords,
    onGenerateSheetMusic, setShowSheetMusic,
    onShare, onCopyLink, onSimilarSong, copiedLink,
  } = props

  return (
    <>
      {/* Lyrics section */}
      {lyrics && !instrumental && (
        <div style={{ marginTop: 16 }}>
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowLyrics(!showLyrics)}
            style={{
              width: '100%', padding: '14px 16px',
              borderRadius: 16,
              border: '1px solid var(--glass-border)',
              background: 'var(--glass-bg)',
              backdropFilter: 'blur(12px)',
              color: 'var(--text)',
              fontSize: 14, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              transition: 'border-color 0.2s',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <LyricsIcon size={16} color="var(--text-sec)" />
              가사 보기 — {title}
            </span>
            <motion.span animate={{ rotate: showLyrics ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDownIcon size={16} color="var(--text-muted)" />
            </motion.span>
          </motion.button>

          <AnimatePresence>
            {showLyrics && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                style={{ overflow: 'hidden', marginTop: 8 }}
              >
                {editingLyrics ? (
                  <div style={{
                    padding: '18px', borderRadius: 16,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(139,92,246,0.3)',
                    backdropFilter: 'blur(12px)',
                  }}>
                    <input
                      type="text"
                      value={editedTitle}
                      onChange={e => setEditedTitle(e.target.value)}
                      placeholder="곡 제목"
                      style={{
                        width: '100%', padding: '10px 14px', marginBottom: 8,
                        borderRadius: 10, border: '1px solid var(--border-solid)',
                        background: 'rgba(255,255,255,0.03)', color: 'var(--text)',
                        fontSize: 14, fontWeight: 600, outline: 'none',
                      }}
                    />
                    <textarea
                      value={editedLyrics}
                      onChange={e => setEditedLyrics(e.target.value)}
                      style={{
                        width: '100%', minHeight: 200, padding: '12px',
                        borderRadius: 10, border: '1px solid var(--border-solid)',
                        background: 'rgba(255,255,255,0.03)', color: 'var(--text-sec)',
                        fontSize: 13, lineHeight: 1.8, resize: 'vertical', outline: 'none',
                      }}
                    />
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={onSaveLyricsEdit}
                        style={{
                          flex: 1, padding: '11px', borderRadius: 12,
                          background: 'var(--primary-gradient)', border: 'none',
                          color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                        }}
                      >
                        <CheckIcon size={14} /> 저장
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setEditingLyrics(false)}
                        style={{
                          flex: 1, padding: '11px', borderRadius: 12,
                          background: 'transparent',
                          border: '1px solid var(--border-solid)',
                          color: 'var(--text-sec)', fontSize: 13, cursor: 'pointer',
                        }}
                      >
                        취소
                      </motion.button>
                    </div>
                  </div>
                ) : (
                  <div style={{
                    padding: '18px', borderRadius: 16,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--glass-border)',
                    position: 'relative',
                    backdropFilter: 'blur(12px)',
                  }}>
                    <button
                      onClick={() => { setEditedLyrics(lyrics); setEditedTitle(title); setEditingLyrics(true) }}
                      style={{
                        position: 'absolute', top: 14, right: 14,
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: 8, padding: '5px 10px',
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: 4,
                        color: 'var(--text-muted)', fontSize: 11,
                        transition: 'background 0.2s',
                      }}
                    >
                      <EditIcon size={12} /> 수정
                    </button>
                    <div style={{
                      fontSize: 13, lineHeight: 1.8, color: 'var(--text-sec)',
                      whiteSpace: 'pre-wrap', maxHeight: 300, overflowY: 'auto',
                      paddingRight: 50,
                    }}>
                      {lyrics}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Audio Player */}
      {audioUrl && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginTop: 16 }}
        >
          <AudioPlayer
            src={audioUrl}
            title={title}
            onTimeUpdate={(t, d) => onTimeUpdate(t, d)}
            onPlayStateChange={onPlayStateChange}
          />

          {/* 가사 싱크 */}
          {lyrics && !instrumental && (
            <div style={{ marginTop: 12 }}>
              <LyricsSync
                lyrics={lyrics}
                currentTime={playerTime}
                duration={playerDuration}
                isPlaying={playerPlaying}
                audioUrl={audioUrl}
                songId={currentSongId}
              />
            </div>
          )}

          {/* Action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.3 }}
            style={{ display: 'grid', gridTemplateColumns: lyrics ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)', gap: 8, marginTop: 16 }}
          >
            <motion.a
              whileTap={{ scale: 0.92 }}
              href={`/api/download?url=${encodeURIComponent(audioUrl)}&title=${encodeURIComponent(title || 'ai-music')}`}
              style={{
                padding: '14px 8px',
                borderRadius: 14,
                background: 'var(--primary-gradient-subtle)',
                border: '1px solid rgba(139,92,246,0.15)',
                color: 'var(--primary-dark)', fontSize: 11, fontWeight: 600,
                textDecoration: 'none', textAlign: 'center',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
                cursor: 'pointer',
              }}
            >
              <DownloadIcon size={20} />
              MP3
            </motion.a>
            {lyrics && (
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() => {
                  const text = `${title || '\uBB34\uC81C'}\n\n${lyrics}\n\n---\n\uC7A5\uB974: ${genreLabel}\n\uBD84\uC704\uAE30: ${moodLabel}\nSongbit\uC5D0\uC11C \uC81C\uC791`
                  const blob = new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' })
                  const a = document.createElement('a')
                  a.href = URL.createObjectURL(blob)
                  a.download = `${title || 'lyrics'}.txt`
                  a.click()
                  URL.revokeObjectURL(a.href)
                }}
                style={{
                  padding: '14px 8px',
                  borderRadius: 14,
                  background: 'rgba(34,211,238,0.08)',
                  border: '1px solid rgba(34,211,238,0.12)',
                  color: 'var(--neon)', fontSize: 11, fontWeight: 600,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
                  cursor: 'pointer',
                }}
              >
                <DownloadIcon size={20} />
                가사
              </motion.button>
            )}
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={onShare}
              style={{
                padding: '14px 8px',
                borderRadius: 14,
                background: 'rgba(34,211,238,0.08)',
                border: '1px solid rgba(34,211,238,0.12)',
                color: 'var(--neon)', fontSize: 11, fontWeight: 600,
                cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}
            >
              <ShareIcon size={20} />
              공유
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={onCopyLink}
              style={{
                padding: '14px 8px',
                borderRadius: 14,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--glass-border)',
                color: copiedLink ? 'var(--green)' : 'var(--text-sec)',
                cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
                fontSize: 11, fontWeight: 600,
              }}
            >
              {copiedLink ? <CheckIcon size={20} /> : <CopyIcon size={20} />}
              {copiedLink ? '\uBCF5\uC0AC\uB428' : '\uB9C1\uD06C'}
            </motion.button>
          </motion.div>

          <AnimatePresence>
            {copiedLink && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  marginTop: 8, textAlign: 'center',
                  fontSize: 12, color: 'var(--green)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                }}
              >
                <CheckIcon size={14} color="var(--green)" />
                링크가 복사됐어요!
              </motion.div>
            )}
          </AnimatePresence>

          {/* Feedback */}
          <div style={{ marginTop: 14 }}>
            <FeedbackButtons songId={currentSongId} onSimilar={onSimilarSong} />
          </div>

          {/* Sheet Music Button */}
          {!showSheetMusic && (
            <motion.button
              whileTap={{ scale: 0.97 }}
              whileHover={{ scale: 1.01 }}
              onClick={onGenerateSheetMusic}
              disabled={sheetMusicLoading}
              style={{
                width: '100%', marginTop: 12, padding: '14px',
                borderRadius: 14,
                background: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(168,85,247,0.08) 100%)',
                border: '1px solid rgba(139,92,246,0.2)',
                color: 'var(--primary-dark)',
                fontSize: 14, fontWeight: 600,
                cursor: sheetMusicLoading ? 'wait' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                boxShadow: '0 2px 12px rgba(139,92,246,0.1)',
              }}
            >
              {sheetMusicLoading ? (
                <><span style={{ animation: 'pulse 1.5s ease-in-out infinite' }}>🎵</span> 악보 생성 중...</>
              ) : (
                <>🎼 악보 보기</>
              )}
            </motion.button>
          )}

          {/* Sheet Music Display */}
          {showSheetMusic && sheetMusicLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                marginTop: 12, padding: '40px 20px', textAlign: 'center',
                borderRadius: 20,
                background: 'var(--glass-bg)',
                border: '1px solid var(--glass-border)',
                backdropFilter: 'blur(16px)',
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 12, animation: 'pulse 1.5s ease-in-out infinite' }}>🎼</div>
              <div style={{ color: 'var(--text-sec)', fontSize: 14 }}>AI가 악보를 만들고 있어요...</div>
            </motion.div>
          )}

          {showSheetMusic && !sheetMusicLoading && abcNotation && (
            <SheetMusic
              chart={chartData}
              chords={sheetChords}
              title={title}
              onClose={() => setShowSheetMusic(false)}
            />
          )}
        </motion.div>
      )}
    </>
  )
}
