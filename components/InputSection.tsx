'use client'
import { motion, AnimatePresence } from 'framer-motion'
import ChipSelector from '@/components/ChipSelector'
import PresetSelector from '@/components/PresetSelector'
import {
  GENRES, MOODS, THEMES, VOCALS, VOICE_TONES, CREDIT_COST_PER_SONG,
} from '@/lib/constants'
import {
  SparklesIcon, GuitarIcon, WaveformIcon, MicIcon, EditIcon,
  LyricsIcon, PenIcon, MusicIcon, SettingsIcon, ChevronDownIcon,
} from '@/components/icons'

type LyricsMode = 'ai' | 'custom'

interface InputSectionProps {
  // State
  genre: string
  mood: string
  theme: string
  keywords: string
  vocal: string
  voiceTone: string
  instrumental: boolean
  lyricsMode: LyricsMode
  customLyrics: string
  customTitle: string
  showAdvanced: boolean
  credits: number
  isPro: boolean
  canGenerateInput: boolean
  isLoggedIn: boolean

  // Setters
  setGenre: (v: string) => void
  setMood: (v: string) => void
  setTheme: (v: string) => void
  setKeywords: (v: string) => void
  setVocal: (v: string) => void
  setVoiceTone: (v: string) => void
  setInstrumental: (v: boolean) => void
  setLyricsMode: (v: LyricsMode) => void
  setCustomLyrics: (v: string) => void
  setCustomTitle: (v: string) => void
  setShowAdvanced: (v: boolean) => void
  setShowUpgrade: (v: boolean) => void

  // Actions
  onGenerate: () => void

  // Display
  genreLabel: string
  moodLabel: string
  themeLabel: string
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const staggerItem = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const } },
}

export default function InputSection(props: InputSectionProps) {
  const {
    genre, mood, theme, keywords, vocal, voiceTone, instrumental,
    lyricsMode, customLyrics, customTitle, showAdvanced, credits, isPro,
    canGenerateInput, isLoggedIn,
    setGenre, setMood, setTheme, setKeywords, setVocal, setVoiceTone,
    setInstrumental, setLyricsMode, setCustomLyrics, setCustomTitle,
    setShowAdvanced, setShowUpgrade,
    onGenerate, genreLabel, moodLabel, themeLabel,
  } = props

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {/* Credit indicator */}
      <motion.div variants={staggerItem}>
        {isPro ? (
          <div style={{
            marginBottom: 20, padding: '12px 16px', borderRadius: 12,
            background: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(236,72,153,0.06) 100%)',
            border: '1px solid rgba(139,92,246,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 14 }}>✨</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary-dark)' }}>관리자 — 무제한</span>
            </div>
            <span style={{
              fontSize: 10, fontWeight: 700, color: 'white',
              padding: '3px 8px', borderRadius: 6,
              background: 'var(--primary-gradient)',
            }}>ADMIN</span>
          </div>
        ) : !isLoggedIn ? (
          <div style={{
            marginBottom: 20, padding: '14px 16px', borderRadius: 12,
            background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(34,211,238,0.06) 100%)',
            border: '1px solid rgba(139,92,246,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 14 }}>🎁</span>
              <span style={{ fontSize: 13, color: 'var(--text-sec)' }}>
                로그인하면 <strong style={{ color: 'var(--primary-dark)' }}>무료 3곡</strong> 제공!
              </span>
            </div>
          </div>
        ) : (
          <div style={{
            marginBottom: 20, padding: '12px 16px', borderRadius: 12,
            background: credits <= 1 ? 'rgba(251,191,36,0.08)' : 'rgba(139,92,246,0.06)',
            border: `1px solid ${credits <= 1 ? 'rgba(251,191,36,0.15)' : 'rgba(139,92,246,0.1)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 14 }}>{credits <= 1 ? '⚡' : '🎵'}</span>
              <span style={{ fontSize: 13, color: credits <= 1 ? 'var(--orange)' : 'var(--text-sec)' }}>
                크레딧: <strong style={{ color: credits === 0 ? 'var(--red)' : 'var(--text)' }}>{credits}곡</strong>
              </span>
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowUpgrade(true)}
              style={{
                fontSize: 11, fontWeight: 700, color: '#0a0a0f',
                background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                border: 'none',
                padding: '5px 12px', borderRadius: 8, cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(251,191,36,0.3)',
              }}
            >
              충전하기
            </motion.button>
          </div>
        )}
      </motion.div>

      {/* Lyrics Mode Toggle */}
      <motion.div variants={staggerItem} style={{ marginBottom: 24 }}>
        <div style={{
          fontSize: 13, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 10,
          display: 'flex', alignItems: 'center', gap: 7,
        }}>
          <LyricsIcon size={16} color="var(--text-sec)" />
          가사 입력 방식
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {([
            { id: 'ai' as const, label: 'AI 자동 생성', icon: <SparklesIcon size={15} /> },
            { id: 'custom' as const, label: '직접 입력', icon: <PenIcon size={15} /> },
          ]).map(opt => (
            <motion.button
              key={opt.id}
              whileTap={{ scale: 0.96 }}
              onClick={() => setLyricsMode(opt.id)}
              style={{
                flex: 1, padding: '13px',
                borderRadius: 14,
                border: lyricsMode === opt.id
                  ? '1.5px solid transparent'
                  : '1.5px solid var(--border-solid)',
                background: lyricsMode === opt.id
                  ? 'linear-gradient(var(--bg3), var(--bg3)) padding-box, var(--primary-gradient) border-box'
                  : 'var(--glass-bg)',
                color: lyricsMode === opt.id ? 'var(--text)' : 'var(--text-muted)',
                fontSize: 13, fontWeight: lyricsMode === opt.id ? 700 : 400,
                opacity: lyricsMode === opt.id ? 1 : 0.5,
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                backdropFilter: 'blur(8px)',
                boxShadow: lyricsMode === opt.id ? '0 0 20px rgba(139,92,246,0.1)' : 'none',
                transition: 'background 0.25s, border 0.25s, box-shadow 0.25s',
              }}
            >
              {opt.icon}
              {opt.label}
            </motion.button>
          ))}
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {lyricsMode === 'ai' ? (
          <motion.div
            key="ai-mode"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            {/* 빠른 시작 프리셋 */}
            <PresetSelector
              genre={genre} mood={mood} theme={theme}
              onSelect={(preset) => {
                setGenre(preset.genre)
                setMood(preset.mood)
                setTheme(preset.theme)
                setKeywords(preset.keywords)
              }}
            />

            <ChipSelector
              label="장르"
              icon={<GuitarIcon size={16} color="var(--text-sec)" />}
              options={GENRES}
              selected={genre}
              onSelect={setGenre}
            />
            <ChipSelector
              label="분위기"
              icon={<WaveformIcon size={16} color="var(--text-sec)" />}
              options={MOODS}
              selected={mood}
              onSelect={setMood}
            />
            <ChipSelector
              label="주제"
              icon={<SparklesIcon size={16} color="var(--text-sec)" />}
              options={THEMES}
              selected={theme}
              onSelect={setTheme}
            />

            {/* 보컬 타입 선택 */}
            {!instrumental && (
              <>
                <ChipSelector
                  label="보컬"
                  icon={<MicIcon size={16} color="var(--text-sec)" />}
                  options={VOCALS}
                  selected={vocal}
                  onSelect={setVocal}
                />
                <ChipSelector
                  label="목소리 톤"
                  icon={<WaveformIcon size={16} color="var(--text-sec)" />}
                  options={VOICE_TONES}
                  selected={voiceTone}
                  onSelect={setVoiceTone}
                />
              </>
            )}

            <div style={{ marginBottom: 24 }}>
              <div style={{
                fontSize: 13, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 10,
                display: 'flex', alignItems: 'center', gap: 7,
              }}>
                <EditIcon size={16} color="var(--text-sec)" />
                추가 키워드 <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(선택)</span>
              </div>
              <textarea
                value={keywords}
                onChange={e => setKeywords(e.target.value)}
                placeholder="예: 여름 바다에서의 첫사랑, 비 오는 날 카페..."
                style={{
                  width: '100%', minHeight: 88, padding: '14px 16px',
                  borderRadius: 14,
                  border: '1.5px solid var(--border-solid)',
                  background: 'rgba(255,255,255,0.03)',
                  color: 'var(--text)',
                  fontSize: 14, lineHeight: 1.6, resize: 'vertical',
                  outline: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  backdropFilter: 'blur(8px)',
                }}
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="custom-mode"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            style={{ marginBottom: 24 }}
          >
            <div style={{ marginBottom: 16 }}>
              <div style={{
                fontSize: 13, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 10,
                display: 'flex', alignItems: 'center', gap: 7,
              }}>
                <MusicIcon size={16} color="var(--text-sec)" />
                곡 제목
              </div>
              <input
                type="text"
                value={customTitle}
                onChange={e => setCustomTitle(e.target.value)}
                placeholder="노래 제목을 입력하세요"
                style={{
                  width: '100%', padding: '14px 16px',
                  borderRadius: 14,
                  border: '1.5px solid var(--border-solid)',
                  background: 'rgba(255,255,255,0.03)',
                  color: 'var(--text)',
                  fontSize: 14, outline: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
              />
            </div>
            <div>
              <div style={{
                fontSize: 13, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 10,
                display: 'flex', alignItems: 'center', gap: 7,
              }}>
                <LyricsIcon size={16} color="var(--text-sec)" />
                가사
                {customLyrics.trim() && (
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>
                    {customLyrics.split('\n').length}줄
                  </span>
                )}
              </div>
              <textarea
                value={customLyrics}
                onChange={e => setCustomLyrics(e.target.value)}
                placeholder={`[Verse 1]\n여기에 가사를 입력하세요...\n\n[Chorus]\n후렴구...`}
                style={{
                  width: '100%', minHeight: 180, padding: '14px 16px',
                  borderRadius: 14,
                  border: '1.5px solid var(--border-solid)',
                  background: 'rgba(255,255,255,0.03)',
                  color: 'var(--text)',
                  fontSize: 14, lineHeight: 1.8, resize: 'vertical',
                  outline: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
              />
            </div>
            <div style={{ marginTop: 16 }}>
              <ChipSelector
                label="장르"
                icon={<GuitarIcon size={16} color="var(--text-sec)" />}
                options={GENRES}
                selected={genre}
                onSelect={setGenre}
              />
              <ChipSelector
                label="분위기"
                icon={<WaveformIcon size={16} color="var(--text-sec)" />}
                options={MOODS}
                selected={mood}
                onSelect={setMood}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Advanced Options */}
      <motion.div variants={staggerItem} style={{ marginBottom: 24 }}>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowAdvanced(!showAdvanced)}
          style={{
            width: '100%', padding: '13px 16px',
            borderRadius: 14,
            border: '1px solid var(--glass-border)',
            background: 'var(--glass-bg)',
            backdropFilter: 'blur(12px)',
            color: 'var(--text-sec)', fontSize: 13, fontWeight: 500,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            transition: 'border-color 0.2s',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SettingsIcon size={16} color="var(--text-sec)" />
            고급 설정
          </span>
          <motion.span
            animate={{ rotate: showAdvanced ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDownIcon size={16} color="var(--text-muted)" />
          </motion.span>
        </motion.button>

        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{
                marginTop: 8, padding: '18px',
                background: 'rgba(255,255,255,0.03)',
                borderRadius: 14,
                border: '1px solid var(--glass-border)',
                backdropFilter: 'blur(12px)',
              }}>
                {/* Instrumental toggle */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <MicIcon size={16} color="var(--text-sec)" />
                    <span style={{ fontSize: 13, color: 'var(--text)' }}>반주만 (Instrumental)</span>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setInstrumental(!instrumental)}
                    style={{
                      width: 48, height: 28, borderRadius: 14, border: 'none',
                      background: instrumental ? 'var(--primary-gradient)' : 'rgba(255,255,255,0.1)',
                      cursor: 'pointer', position: 'relative',
                      transition: 'background 0.3s',
                      boxShadow: instrumental ? '0 0 12px rgba(139,92,246,0.3)' : 'none',
                    }}
                  >
                    <motion.div
                      animate={{ left: instrumental ? 23 : 3 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      style={{
                        width: 22, height: 22, borderRadius: '50%',
                        background: 'white', position: 'absolute', top: 3,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
                      }}
                    />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Generate Button */}
      <motion.div variants={staggerItem}>
        <motion.button
          whileTap={canGenerateInput ? { scale: 0.97 } : {}}
          whileHover={canGenerateInput ? { scale: 1.01 } : {}}
          onClick={onGenerate}
          disabled={!canGenerateInput}
          style={{
            width: '100%', padding: '20px',
            borderRadius: 18, border: canGenerateInput ? '1.5px solid rgba(139,92,246,0.4)' : '1px solid rgba(255,255,255,0.06)',
            background: canGenerateInput
              ? 'linear-gradient(135deg, rgba(88,28,235,0.6), rgba(139,92,246,0.4)), url(/btn-generate.webp) center/cover'
              : 'rgba(255,255,255,0.06)',
            color: canGenerateInput ? '#fff' : 'var(--text-muted)',
            fontSize: 18, fontWeight: 800,
            cursor: canGenerateInput ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            boxShadow: canGenerateInput ? '0 8px 32px rgba(139,92,246,0.35), 0 0 20px rgba(139,92,246,0.15)' : 'none',
            minHeight: 64,
            position: 'relative',
            overflow: 'hidden',
            letterSpacing: '0.03em',
            textShadow: canGenerateInput ? '0 2px 8px rgba(0,0,0,0.5)' : 'none',
          }}
        >
          {canGenerateInput && (
            <div style={{
              position: 'absolute', top: 0, left: '-100%',
              width: '50%', height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
              animation: 'shimmerBtn 3s ease-in-out infinite',
            }} />
          )}
          <SparklesIcon size={20} />
          <span style={{ position: 'relative' }}>
            {!isLoggedIn ? '\uB85C\uADF8\uC778 \uD6C4 \uC2DC\uC791' : instrumental ? '\uBC18\uC8FC \uB9CC\uB4E4\uAE30' : '\uC74C\uC545 \uB9CC\uB4E4\uAE30'}
          </span>
        </motion.button>
      </motion.div>

      {/* Selection summary */}
      <AnimatePresence>
        {canGenerateInput && lyricsMode === 'ai' && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.3 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{
              padding: '12px 16px',
              borderRadius: 12,
              background: 'var(--primary-gradient-subtle)',
              border: '1px solid rgba(139,92,246,0.1)',
              fontSize: 13, color: 'var(--text-sec)', lineHeight: 1.6,
            }}>
              {[genreLabel, moodLabel, themeLabel].filter(Boolean).join(' · ') || ''}
              {keywords && (
                <span style={{ color: 'var(--text-muted)' }}>
                  {[genreLabel, moodLabel, themeLabel].some(Boolean) ? ' · ' : ''}
                  &ldquo;{keywords.slice(0, 30)}{keywords.length > 30 ? '...' : ''}&rdquo;
                </span>
              )}
              {instrumental && <span style={{ color: 'var(--accent2)' }}> · 반주</span>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
