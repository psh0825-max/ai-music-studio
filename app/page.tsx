'use client'
import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'
import Onboarding from '@/components/Onboarding'
import ProfileModal from '@/components/ProfileModal'
import LegalModal from '@/components/LegalModal'
import Header from '@/components/Header'
import BottomNav, { TabId } from '@/components/BottomNav'
import InputSection from '@/components/InputSection'
import GeneratingSection from '@/components/GeneratingSection'
import ResultSection from '@/components/ResultSection'
import HistorySection from '@/components/HistorySection'
import SettingsSection from '@/components/SettingsSection'
import {
  MusicIcon, SparklesIcon,
} from '@/components/icons'
import { GENRES, MOODS, THEMES, MODELS, PRESETS, VOCALS, VOICE_TONES, SongHistory, CREDIT_PACKAGES, CREDIT_COST_PER_SONG } from '@/lib/constants'
import { VERSION, CONTACT_EMAIL, SUPPORT_URL } from '@/lib/version'
import { logUserAction, logError, logPerformance } from '@/lib/logger'
import { apiCall, fetchWithTimeout } from '@/lib/api'
import { getHistory, saveToHistory, removeFromHistory, generateId, downloadAndSaveAudio, saveVideoBlob, getVideoBlob } from '@/lib/storage'
import { useAuth } from '@/lib/auth'
import { canGenerate, getCredits, consumeCredit, INITIAL_CREDITS } from '@/lib/usage'
import { requestPayment, CREDIT_PACKS } from '@/lib/payment'
import { StepStatus } from '@/components/ProgressSteps'

type Phase = 'input' | 'generating' | 'done' | 'error'
type LyricsMode = 'ai' | 'custom'

export default function MainPage() {
  const { user, isPro } = useAuth()
  const userId = user?.id

  // ─── Core State ────────────────────────────────────────
  const [genre, setGenre] = useState('')
  const [mood, setMood] = useState('')
  const [theme, setTheme] = useState('')
  const [keywords, setKeywords] = useState('')
  const [phase, setPhase] = useState<Phase>('input')
  const [stepStatuses, setStepStatuses] = useState<StepStatus[]>(['waiting', 'waiting', 'waiting'])
  const [stepDetails, setStepDetails] = useState<string[]>(['', '', ''])
  const [lyrics, setLyrics] = useState('')
  const [title, setTitle] = useState('')
  const [audioUrl, setAudioUrl] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [history, setHistory] = useState<SongHistory[]>([])
  const [showLyrics, setShowLyrics] = useState(false)
  const [editingLyrics, setEditingLyrics] = useState(false)
  const [editedLyrics, setEditedLyrics] = useState('')
  const [editedTitle, setEditedTitle] = useState('')
  const [instrumental, setInstrumental] = useState(false)
  const [model, setModel] = useState('V4_5')
  const [vocal, setVocal] = useState('any')
  const [voiceTone, setVoiceTone] = useState('none')
  const [playerTime, setPlayerTime] = useState(0)
  const [playerDuration, setPlayerDuration] = useState(0)
  const [playerPlaying, setPlayerPlaying] = useState(false)
  const [lyricsMode, setLyricsMode] = useState<LyricsMode>('ai')
  const [customLyrics, setCustomLyrics] = useState('')
  const [customTitle, setCustomTitle] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [currentSongId, setCurrentSongId] = useState('')
  const abortRef = useRef(false)

  // Sheet music
  const [showSheetMusic, setShowSheetMusic] = useState(false)
  const [sheetMusicLoading, setSheetMusicLoading] = useState(false)
  const [abcNotation, setAbcNotation] = useState('')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [chartData, setChartData] = useState<any>(null)
  const [sheetChords, setSheetChords] = useState<string[]>([])

  // Music video
  const [mvLoading, setMvLoading] = useState(false)
  const [mvProgress, setMvProgress] = useState('')
  const [mvVideoUrl, setMvVideoUrl] = useState('')
  const [showMvPlayer, setShowMvPlayer] = useState(false)

  // Per-song loading states
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [loadingType, setLoadingType] = useState<string | null>(null)

  // UI state
  const [recoveryToast, setRecoveryToast] = useState('')
  const [showProfile, setShowProfile] = useState(false)
  const [showTerms, setShowTerms] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [showRefund, setShowRefund] = useState(false)
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [credits, setCredits] = useState(0)
  const [activeTab, setActiveTab] = useState<TabId>('create')
  const [showHero, setShowHero] = useState(() => {
    if (typeof window === 'undefined') return true
    try { return !localStorage.getItem('songbit-hero-seen') } catch { return true }
  })

  // ─── Effects ───────────────────────────────────────────
  useEffect(() => { setHistory(getHistory(userId)) }, [userId])
  useEffect(() => { setCredits(userId ? getCredits(userId) : 0) }, [userId, isPro, phase])

  useEffect(() => {
    return () => {
      abortRef.current = true
      if (mvVideoUrl && mvVideoUrl.startsWith('blob:')) URL.revokeObjectURL(mvVideoUrl)
    }
  }, [mvVideoUrl])

  // Back button: result/generating → create tab
  useEffect(() => {
    if (phase === 'generating' || phase === 'done') {
      window.history.pushState({ phase }, '')
    }
  }, [phase])

  useEffect(() => {
    const onBack = (e: PopStateEvent) => {
      if (phase === 'done' || phase === 'error') {
        e.preventDefault()
        setPhase('input')
        setActiveTab('create')
        setStepStatuses(['waiting', 'waiting', 'waiting'])
        setStepDetails(['', '', ''])
        window.history.pushState(null, '')
      } else if (phase === 'generating') {
        e.preventDefault()
        window.history.pushState(null, '')
      }
    }
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [phase])

  // Recovery
  useEffect(() => {
    try {
      const raw = localStorage.getItem('ai-music-pending')
      if (!raw) return
      const pending = JSON.parse(raw)
      if (Date.now() - pending.startedAt > 10 * 60 * 1000) {
        localStorage.removeItem('ai-music-pending')
        return
      }
      setTitle(pending.title || '')
      setLyrics(pending.lyrics || '')
      if (pending.genre) {
        const g = GENRES.find(g => g.style === pending.genre || g.label === pending.genre)
        if (g) setGenre(g.id)
      }
      if (pending.mood) {
        const m = MOODS.find(m => m.style === pending.mood || m.label === pending.mood)
        if (m) setMood(m.id)
      }
      if (pending.model) setModel(pending.model)
      if (pending.instrumental) setInstrumental(pending.instrumental)

      setRecoveryToast('이전 작업을 복구하는 중...')
      setTimeout(() => setRecoveryToast(''), 3000)

      setPhase('generating')
      setStepStatuses(['done', 'active', 'waiting'])
      setStepDetails([
        pending.instrumental ? '반주 모드 — 가사 불필요' : (pending.title ? `"${pending.title}" 가사 완성!` : ''),
        '음악을 만들고 있어요... (복구됨)',
        '',
      ])

      const taskId = pending.taskId
      abortRef.current = false
      ;(async () => {
        try {
          const result = await pollStatus(taskId)
          const resultTitle = result.title || pending.title || ''
          setTitle(resultTitle)
          setAudioUrl(result.audioUrl)
          updateStep(1, 'done', '곡 생성 완료!')
          updateStep(2, 'done', '음악이 준비됐어요!')
          setPhase('done')
          localStorage.removeItem('ai-music-pending')
          consumeCredit(userId, isPro)
          setCredits(getCredits(userId))

          const songId = generateId()
          setCurrentSongId(songId)
          const song: SongHistory = {
            id: songId, title: resultTitle, genre: pending.genreLabel || '',
            mood: pending.moodLabel || '', theme: '', keywords: '',
            lyrics: pending.lyrics || '', audioUrl: result.audioUrl,
            createdAt: Date.now(), instrumental: pending.instrumental || false,
            model: pending.model || 'V4', taskId: result.taskId || taskId, audioId: result.audioId,
          }
          if (user) { saveToHistory(song, userId); setHistory(getHistory(userId)) }
          else { saveToHistory(song); setHistory(getHistory()) }
          downloadAndSaveAudio(songId, result.audioUrl).catch(err => console.warn('MP3 저장 실패:', err))
        } catch (err: unknown) {
          localStorage.removeItem('ai-music-pending')
          const msg = err instanceof Error ? err.message : '알 수 없는 오류가 발생했어요'
          if (msg === 'cancelled') return
          setErrorMsg(msg)
          setPhase('error')
          setStepStatuses(prev => prev.map(s => s === 'active' ? 'error' : s) as StepStatus[])
        }
      })()
    } catch { localStorage.removeItem('ai-music-pending') }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ─── Memos ─────────────────────────────────────────────
  const genreObj = useMemo(() => GENRES.find(g => g.id === genre), [genre])
  const moodObj = useMemo(() => MOODS.find(m => m.id === mood), [mood])
  const genreLabel = useMemo(() => genreObj?.label || '', [genreObj])
  const moodLabel = useMemo(() => moodObj?.label || '', [moodObj])
  const themeLabel = useMemo(() => THEMES.find(t => t.id === theme)?.label || '', [theme])
  const genreStyle = useMemo(() => genreObj?.style || genreLabel, [genreObj, genreLabel])
  const moodStyle = useMemo(() => moodObj?.style || moodLabel, [moodObj, moodLabel])
  const vocalStyle = useMemo(() => [
    VOCALS.find(v => v.id === vocal)?.style || '',
    VOICE_TONES.find(t => t.id === voiceTone)?.style || '',
  ].filter(Boolean).join(', '), [vocal, voiceTone])

  const canGenerateInput = useMemo(() => lyricsMode === 'custom'
    ? customLyrics.trim().length > 0
    : (genre || mood || theme || keywords), [lyricsMode, customLyrics, genre, mood, theme, keywords])

  const steps = useMemo(() => [
    { label: instrumental ? '반주 모드' : 'AI 가사 작성', emoji: '✍️', status: stepStatuses[0], detail: stepDetails[0] },
    { label: instrumental ? '반주 곡 생성' : '보컬 곡 생성', emoji: '🎤', status: stepStatuses[1], detail: stepDetails[1] },
    { label: '완성!', emoji: '🎉', status: stepStatuses[2], detail: stepDetails[2] },
  ], [instrumental, stepStatuses, stepDetails])

  // ─── Handlers ──────────────────────────────────────────
  const updateStep = useCallback((idx: number, status: StepStatus, detail?: string) => {
    setStepStatuses(prev => { const n = [...prev]; n[idx] = status; return n })
    if (detail !== undefined) setStepDetails(prev => { const n = [...prev]; n[idx] = detail; return n })
  }, [])

  const pollStatus = useCallback(async (taskId: string): Promise<{ audioUrl: string; title?: string; audioId?: string; taskId?: string }> => {
    const maxAttempts = 120
    for (let i = 0; i < maxAttempts; i++) {
      if (abortRef.current) throw new Error('cancelled')
      await new Promise(r => setTimeout(r, 5000))
      const res = await fetch(`/api/status/${taskId}`)
      if (!res.ok) {
        if (res.status >= 500) { updateStep(1, 'active', `서버 응답 대기 중... 재시도 (${i + 1})`); continue }
        throw new Error('상태 확인 실패')
      }
      const data = await res.json()
      if (data.status === 'complete') return { audioUrl: data.audioUrl, title: data.title, audioId: data.audioId, taskId: data.taskId || taskId }
      if (data.status === 'error') throw new Error(data.error || '생성 실패')
      const pctStr = Math.min(Math.round((i + 1) * 5 / 180 * 100), 95)
      updateStep(1, 'active', `음악을 만들고 있어요... ${pctStr}%`)
    }
    throw new Error('시간 초과 — 10분 이상 소요되어 중단됐어요. 다시 시도해주세요.')
  }, [updateStep])

  const handleGenerate = useCallback(async () => {
    if (!genre && !mood && !theme && !keywords && lyricsMode === 'ai') return
    if (lyricsMode === 'custom' && !customLyrics.trim()) return
    // 로그인 필수
    if (!user) {
      logUserAction('generate_blocked_not_logged_in', {})
      alert('\uB85C\uADF8\uC778 \uD6C4 \uC774\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694!\n\uBB34\uB8CC 3\uACE1 \uC81C\uACF5 \uD68C\uC6D0\uAC00\uC785')
      return
    }
    if (!canGenerate(userId, isPro)) {
      logUserAction('generate_blocked_no_credits', { userId: userId || 'anonymous', isPro })
      setShowUpgrade(true)
      return
    }

    const startTime = Date.now()
    logUserAction('generate_start', { userId: userId || 'anonymous', genre, mood, theme, keywords, lyricsMode, instrumental, model })

    abortRef.current = false
    setPhase('generating')
    setStepStatuses(instrumental ? ['waiting', 'active', 'waiting'] : ['active', 'waiting', 'waiting'])
    setStepDetails(instrumental
      ? ['', '반주 곡 생성을 시작합니다...', '']
      : [lyricsMode === 'custom' ? '가사 확인 중...' : '가사를 작성하고 있어요...', '', ''])
    setLyrics(''); setTitle(''); setAudioUrl(''); setErrorMsg('')
    setShowLyrics(false); setEditingLyrics(false); setCurrentSongId('')

    try {
      let finalTitle = ''
      let finalLyrics = ''

      if (instrumental) {
        updateStep(0, 'done', '반주 모드 — 가사 불필요')
        finalTitle = `${[genreLabel, moodLabel].filter(Boolean).join(' ')} Instrumental`.trim() || 'Instrumental'
      } else if (lyricsMode === 'custom') {
        finalTitle = customTitle.trim() || '무제'
        finalLyrics = customLyrics.trim()
        setTitle(finalTitle); setLyrics(finalLyrics)
        updateStep(0, 'done', `"${finalTitle}" 가사 확인 완료!`)
      } else {
        const lyricsData = await apiCall<{title: string; lyrics: string}>('/api/lyrics', {
          method: 'POST',
          body: JSON.stringify({ genre: genreLabel, mood: moodLabel, theme: themeLabel, keywords }),
          timeout: 60000, retries: 1,
        })
        finalTitle = lyricsData.title
        finalLyrics = lyricsData.lyrics
        setTitle(finalTitle); setLyrics(finalLyrics)
        updateStep(0, 'done', `"${finalTitle}" 가사 완성!`)
      }

      updateStep(1, 'active', `${instrumental ? '반주' : '보컬'} 곡 생성을 시작합니다...`)
      const songData = await apiCall<{taskId: string; status: string; demo?: boolean; error?: string}>('/api/generate-song', {
        method: 'POST',
        body: JSON.stringify({ title: finalTitle, lyrics: finalLyrics, genre: genreStyle, mood: moodStyle, vocal: vocalStyle, instrumental, model }),
        timeout: 45000, retries: 1,
      })

      if (songData.demo) {
        updateStep(1, 'done', '데모 모드: API 키 미설정')
        updateStep(2, 'done', '가사는 정상 생성됨!')
        setPhase('done'); setShowLyrics(true)
        consumeCredit(userId, isPro); setCredits(getCredits(userId))
        return
      }
      if (songData.error) throw new Error(songData.error)

      localStorage.setItem('ai-music-pending', JSON.stringify({
        taskId: songData.taskId, title: finalTitle, lyrics: finalLyrics,
        genre: genreStyle, mood: moodStyle, genreLabel, moodLabel, model, instrumental, startedAt: Date.now(),
      }))

      updateStep(1, 'active', '음악을 만들고 있어요... (약 2~4분 소요)')
      const result = await pollStatus(songData.taskId)
      const resultTitle = result.title || finalTitle
      setTitle(resultTitle); setAudioUrl(result.audioUrl)
      updateStep(1, 'done', '곡 생성 완료!')
      updateStep(2, 'done', '음악이 준비됐어요!')
      setPhase('done')
      localStorage.removeItem('ai-music-pending')
      consumeCredit(userId, isPro); setCredits(getCredits(userId))

      logUserAction('generate_success', {
        userId: userId || 'anonymous', songTitle: resultTitle,
        genre: genreLabel, mood: moodLabel, theme: themeLabel,
        instrumental, model, duration: Date.now() - startTime,
      })
      logPerformance('song_generation', Date.now() - startTime, { genre: genreLabel, mood: moodLabel, instrumental, model })

      const songId = generateId()
      setCurrentSongId(songId)
      const song: SongHistory = {
        id: songId, title: resultTitle, genre: genreLabel, mood: moodLabel, theme: themeLabel,
        keywords, lyrics: finalLyrics, audioUrl: result.audioUrl, createdAt: Date.now(),
        instrumental, model, taskId: result.taskId || songData.taskId, audioId: result.audioId,
      }
      if (user) { saveToHistory(song, userId); setHistory(getHistory(userId)) }
      else { saveToHistory(song); setHistory(getHistory()) }
      downloadAndSaveAudio(songId, result.audioUrl).catch(err => console.warn('MP3 저장 실패:', err))
    } catch (err: unknown) {
      localStorage.removeItem('ai-music-pending')
      const msg = err instanceof Error ? err.message : '알 수 없는 오류가 발생했어요'
      if (msg === 'cancelled') { logUserAction('generate_cancelled', { userId: userId || 'anonymous' }); return }
      logError('Song generation failed', err instanceof Error ? err : new Error(msg), {
        userId: userId || 'anonymous', genre, mood, theme, keywords, lyricsMode, instrumental, model, duration: Date.now() - startTime,
      })

      let friendlyMsg = msg
      if (msg.includes('fetch') || msg.includes('network') || msg.includes('Failed to fetch')) friendlyMsg = '네트워크 연결을 확인해주세요.'
      else if (msg.includes('credit') || msg.includes('크레딧') || msg.includes('quota')) friendlyMsg = 'API 크레딧이 부족해요.'
      else if (msg.includes('SENSITIVE')) friendlyMsg = '부적절한 단어가 포함되어 있어요. 다른 키워드로 시도해주세요.'
      setErrorMsg(friendlyMsg)
      setPhase('error')
      setStepStatuses(prev => prev.map(s => s === 'active' ? 'error' : s) as StepStatus[])
    }
  }, [genre, mood, theme, keywords, lyricsMode, customLyrics, customTitle, instrumental, model, genreLabel, moodLabel, themeLabel, genreStyle, moodStyle, vocalStyle, userId, isPro, user, updateStep, pollStatus])

  const handleReset = useCallback(() => {
    setPhase('input'); setStepStatuses(['waiting', 'waiting', 'waiting']); setStepDetails(['', '', ''])
    setLyrics(''); setTitle(''); setAudioUrl(''); setErrorMsg('')
    setShowLyrics(false); setEditingLyrics(false); setCurrentSongId('')
    setShowSheetMusic(false); setAbcNotation(''); setSheetChords([])
    setMvVideoUrl(''); setShowMvPlayer(false); setMvLoading(false); setMvProgress('')
    abortRef.current = true
  }, [])

  const handleSimilarSong = useCallback(() => {
    setPhase('input'); setStepStatuses(['waiting', 'waiting', 'waiting']); setStepDetails(['', '', ''])
    setLyrics(''); setTitle(''); setAudioUrl(''); setErrorMsg('')
    setShowLyrics(false); setEditingLyrics(false); setCurrentSongId('')
    abortRef.current = true
  }, [])

  const handleSaveLyricsEdit = useCallback(() => {
    setTitle(editedTitle); setLyrics(editedLyrics); setEditingLyrics(false)
  }, [editedTitle, editedLyrics])

  const handleGenerateSheetMusic = async (songTitle?: string, songLyrics?: string, songGenre?: string, songMood?: string, savedNotation?: string, historySongId?: string) => {
    if (savedNotation) {
      try {
        const parsed = JSON.parse(savedNotation)
        if (parsed.chart && parsed.chart.sections) {
          setChartData(parsed.chart); setSheetChords(parsed.chords || []); setShowSheetMusic(true)
          if (historySongId) { setLoadingId(null); setLoadingType(null) }
          return
        }
      } catch { /* fall through */ }
    }
    if (historySongId) { setLoadingId(historySongId); setLoadingType('sheet') }
    setSheetMusicLoading(true); setShowSheetMusic(true)
    try {
      const res = await fetch('/api/sheet-music', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: songTitle || title, lyrics: songLyrics || lyrics, genre: songGenre || genreStyle, mood: songMood || moodStyle }),
      })
      if (!res.ok) { const errData = await res.json().catch(() => null); throw new Error(errData?.error || '코드 차트 생성 실패') }
      const data = await res.json()
      setChartData(data.chart); setAbcNotation(JSON.stringify(data)); setSheetChords(data.chords || [])
      const saveSongId = historySongId || currentSongId
      if (saveSongId) {
        const h = getHistory(userId)
        const idx = h.findIndex(s => s.id === saveSongId)
        if (idx !== -1) {
          h[idx].abcNotation = data.notation
          localStorage.setItem(userId ? `music-history-${userId}` : 'music-history', JSON.stringify(h))
          setHistory([...h])
        }
      }
    } catch (err) {
      console.error('Sheet music error:', err); setShowSheetMusic(false)
      alert(err instanceof Error ? err.message : '악보 생성에 실패했습니다')
    } finally { setSheetMusicLoading(false); setLoadingId(null); setLoadingType(null) }
  }

  const handleDelete = useCallback((id: string) => { removeFromHistory(id, userId); setHistory(getHistory(userId)) }, [userId])

  const handleShare = useCallback(async () => {
    const parts = [genreLabel, moodLabel].filter(Boolean).join(' · ')
    const text = `🎵 "${title}"${parts ? ` | ${parts}` : ''}\n🎤 Songbit으로 만든 곡\n${window.location.href}`
    if (navigator.share) { try { await navigator.share({ title: `Songbit — ${title}`, text }) } catch { /* cancelled */ } }
    else { await navigator.clipboard.writeText(text); setCopiedLink(true); setTimeout(() => setCopiedLink(false), 2000) }
  }, [genreLabel, moodLabel, title])

  const handleCopyLink = useCallback(async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopiedLink(true); setTimeout(() => setCopiedLink(false), 2000)
  }, [])

  const formatDate = useCallback((ts: number) => {
    const d = new Date(ts)
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
  }, [])

  const handleHeroAction = useCallback(() => {
    setShowHero(false); setActiveTab('create')
    try { localStorage.setItem('songbit-hero-seen', '1') } catch {}
  }, [])

  // ─── Render ────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <Onboarding />

      {/* Recovery Toast */}
      <AnimatePresence>
        {recoveryToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{
              position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 9999,
              padding: '12px 24px', borderRadius: 14,
              background: 'linear-gradient(135deg, rgba(139,92,246,0.9) 0%, rgba(168,85,247,0.9) 100%)',
              color: 'white', fontSize: 14, fontWeight: 600,
              boxShadow: '0 8px 32px rgba(139,92,246,0.4)',
              backdropFilter: 'blur(12px)',
              display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap',
            }}
          >
            <span style={{ animation: 'pulse 1.5s ease-in-out infinite' }}>🔄</span>
            {recoveryToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <AnimatePresence>
        {showHero && phase === 'input' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            style={{
              position: 'absolute', inset: 0, zIndex: 10,
              background: 'linear-gradient(135deg, #0a0a0f 0%, #12121a 40%, rgba(139,92,246,0.08) 100%)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              textAlign: 'center', padding: '40px 24px', overflow: 'hidden',
            }}
          >
            {/* Animated background */}
            <div style={{
              position: 'absolute', inset: 0,
              background: `
                radial-gradient(circle at 20% 30%, rgba(139,92,246,0.15) 0%, transparent 50%),
                radial-gradient(circle at 80% 70%, rgba(236,72,153,0.12) 0%, transparent 50%),
                radial-gradient(circle at 50% 50%, rgba(34,211,238,0.08) 0%, transparent 50%)
              `,
            }} />

            {/* Floating notes */}
            {['♪', '♫', '♬', '♩', '♪', '♫', '♬', '♩'].map((note, i) => (
              <motion.div
                key={i}
                animate={{ y: [0, -14, -8, -18, 0], rotate: [0, 5, -3, 2, 0] }}
                transition={{ repeat: Infinity, duration: 4 + i * 0.3, delay: i * 0.6, ease: 'easeInOut' }}
                style={{
                  position: 'absolute',
                  fontSize: [16, 20, 14, 18, 12, 22, 15, 17][i],
                  opacity: 0.12,
                  top: [15, 25, 45, 65, 35, 55, 75, 85][i] + '%',
                  left: [10, 85, 5, 90, 70, 15, 80, 30][i] + '%',
                  color: ['var(--primary)', 'var(--accent2)', 'var(--neon)'][i % 3],
                }}
              >
                {note}
              </motion.div>
            ))}

            {/* Main content */}
            <div style={{ position: 'relative', zIndex: 2, maxWidth: 400 }}>
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{ marginBottom: 24 }}
              >
                <div style={{
                  width: 80, height: 80, borderRadius: 24,
                  background: 'var(--primary-gradient)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 20px',
                  boxShadow: '0 8px 40px rgba(139,92,246,0.4)',
                  animation: 'pulseGlow 3s ease infinite',
                }}>
                  <MusicIcon size={40} color="white" strokeWidth={1.5} />
                </div>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="gradient-text"
                style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.1, marginBottom: 16, letterSpacing: '-0.02em' }}
              >
                AI로 나만의<br />음악을 만들어보세요
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                style={{ fontSize: 16, color: 'var(--text-sec)', lineHeight: 1.6, marginBottom: 40 }}
              >
                장르와 분위기만 선택하면<br />AI가 가사부터 멜로디까지 완성해드립니다
              </motion.p>

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.03 }}
                onClick={handleHeroAction}
                style={{
                  padding: '18px 32px', borderRadius: 20, border: 'none',
                  background: 'var(--primary-gradient)', color: 'white',
                  fontSize: 18, fontWeight: 700, cursor: 'pointer',
                  boxShadow: '0 12px 40px rgba(139,92,246,0.4)',
                  position: 'relative', overflow: 'hidden', minHeight: 60,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, margin: '0 auto',
                }}
              >
                <div style={{
                  position: 'absolute', top: 0, left: '-100%', width: '50%', height: '100%',
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                  animation: 'shimmerBtn 4s ease-in-out infinite',
                }} />
                <SparklesIcon size={20} />
                지금 만들기
              </motion.button>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 20 }}
              >
                ✨ 2-3분만에 완성되는 나만의 음악
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      {!showHero && (
        <Header
          credits={credits}
          isPro={isPro}
          onOpenProfile={() => setShowProfile(true)}
          onOpenUpgrade={() => setShowUpgrade(true)}
        />
      )}

      {/* Credit charge modal */}
      <AnimatePresence>
        {showUpgrade && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 9997,
              background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
            }}
            onClick={() => setShowUpgrade(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={e => e.stopPropagation()}
              style={{
                width: '100%', maxWidth: 400,
                background: 'var(--bg2)', borderRadius: 24,
                border: '1px solid var(--glass-border)',
                overflow: 'hidden',
                boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
              }}
            >
              <div style={{
                padding: '32px 28px 20px', textAlign: 'center',
                background: 'linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(236,72,153,0.12) 100%)',
              }}>
                <div style={{ fontSize: 44, marginBottom: 10 }}>🎵</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', marginBottom: 6 }}>크레딧 충전</div>
                <div style={{ fontSize: 14, color: 'var(--text-sec)', lineHeight: 1.6 }}>크레딧으로 AI 음악을 만들어보세요</div>
                {!isPro && (
                  <div style={{
                    marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 6,
                    padding: '6px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.08)',
                    fontSize: 13, fontWeight: 600, color: 'var(--text)',
                  }}>
                    현재 잔액: <strong style={{ color: credits > 0 ? 'var(--primary-dark)' : 'var(--red)' }}>{credits}곡</strong>
                  </div>
                )}
              </div>
              <div style={{ padding: '20px 28px 28px' }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                  <div style={{ flex: 1, padding: '12px', borderRadius: 12, textAlign: 'center', background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.12)' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>곡 생성</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--primary-dark)' }}>{CREDIT_COST_PER_SONG.toLocaleString()}원</div>
                  </div>
                  <div style={{ flex: 1, padding: '12px', borderRadius: 12, textAlign: 'center', background: 'rgba(236,72,153,0.06)', border: '1px solid rgba(236,72,153,0.12)' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>무료 체험</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--accent2)' }}>{INITIAL_CREDITS}곡</div>
                  </div>
                </div>

                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 8 }}>충전 패키지</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                  {CREDIT_PACKAGES.map((pkg) => (
                    <motion.div
                      key={pkg.id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        const pack = CREDIT_PACKS.find(p => p.id === pkg.id)
                        if (pack) requestPayment(pack, userId).catch(e => console.error('payment error', e))
                      }}
                      style={{
                        padding: '14px 16px', borderRadius: 14,
                        background: pkg.best
                          ? 'linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(236,72,153,0.08) 100%)'
                          : 'rgba(255,255,255,0.03)',
                        border: pkg.best ? '1.5px solid rgba(139,92,246,0.3)' : '1px solid var(--glass-border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        position: 'relative', cursor: 'pointer',
                      }}
                    >
                      {pkg.best && (
                        <div style={{
                          position: 'absolute', top: -8, right: 12,
                          padding: '2px 10px', borderRadius: 8,
                          background: 'var(--primary-gradient)', fontSize: 10, fontWeight: 700, color: 'white',
                        }}>인기!</div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 18 }}>{pkg.emoji}</span>
                        <div>
                          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>{pkg.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{pkg.credits}곡 • {pkg.bonusText}</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--primary-dark)' }}>{pkg.priceText}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>곡당 {pkg.unitPrice}원</div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div style={{
                  padding: '10px', borderRadius: 10,
                  background: 'rgba(139,92,246,0.04)', border: '1px solid rgba(139,92,246,0.08)',
                  marginBottom: 12, textAlign: 'center',
                }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {'\uBB38\uC758: '}
                    <a href="mailto:support@lightonpluslab.com" style={{ color: 'var(--primary-dark)', textDecoration: 'none' }}>support@lightonpluslab.com</a>
                    {' | '}
                    <button onClick={() => { setShowUpgrade(false); setShowRefund(true) }}
                      style={{ background: 'none', border: 'none', color: 'var(--primary-dark)', fontSize: 11, textDecoration: 'underline', cursor: 'pointer', padding: 0, minHeight: 'auto', minWidth: 'auto' }}>
                      {'\uD658\uBD88 \uC815\uCC45'}
                    </button>
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowUpgrade(false)}
                  style={{
                    width: '100%', padding: '14px', borderRadius: 14,
                    border: '1px solid var(--glass-border)',
                    background: 'var(--glass-bg)', color: 'var(--text)',
                    fontSize: 14, fontWeight: 600, cursor: 'pointer', minHeight: 48,
                  }}
                >
                  {'\uB2EB\uAE30'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <ProfileModal open={showProfile} onClose={() => setShowProfile(false)} />
      <LegalModal type="terms" open={showTerms} onClose={() => setShowTerms(false)} />
      <LegalModal type="privacy" open={showPrivacy} onClose={() => setShowPrivacy(false)} />
      <LegalModal type="refund" open={showRefund} onClose={() => setShowRefund(false)} />

      {/* Main Content */}
      <div style={{
        flex: 1, overflowY: 'auto',
        paddingBottom: showHero ? 0 : 'max(120px, calc(100px + env(safe-area-inset-bottom, 0px)))',
      }}>
        {!showHero && (
          <div style={{ padding: '20px 20px 0' }}>
            <AnimatePresence mode="wait">
              {activeTab === 'create' && (
                <motion.div
                  key="create"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.25 }}
                >
                  {phase === 'input' && (
                    <InputSection
                      genre={genre} mood={mood} theme={theme} keywords={keywords}
                      vocal={vocal} voiceTone={voiceTone} instrumental={instrumental}
                      lyricsMode={lyricsMode} customLyrics={customLyrics} customTitle={customTitle}
                      showAdvanced={showAdvanced} credits={credits} isPro={isPro}
                      canGenerateInput={!!canGenerateInput} isLoggedIn={!!user}
                      setGenre={setGenre} setMood={setMood} setTheme={setTheme} setKeywords={setKeywords}
                      setVocal={setVocal} setVoiceTone={setVoiceTone} setInstrumental={setInstrumental}
                      setLyricsMode={setLyricsMode} setCustomLyrics={setCustomLyrics} setCustomTitle={setCustomTitle}
                      setShowAdvanced={setShowAdvanced} setShowUpgrade={setShowUpgrade}
                      onGenerate={handleGenerate}
                      genreLabel={genreLabel} moodLabel={moodLabel} themeLabel={themeLabel}
                    />
                  )}

                  {(phase === 'generating' || phase === 'done' || phase === 'error') && (
                    <GeneratingSection
                      steps={steps}
                      phase={phase}
                      errorMsg={errorMsg}
                      onReset={handleReset}
                    >
                      {phase === 'done' && audioUrl && (
                        <ResultSection
                          title={title} lyrics={lyrics} audioUrl={audioUrl}
                          instrumental={instrumental} genreLabel={genreLabel} moodLabel={moodLabel}
                          genreStyle={genreStyle} moodStyle={moodStyle}
                          currentSongId={currentSongId} userId={userId}
                          onTimeUpdate={(t, d) => { setPlayerTime(t); setPlayerDuration(d) }}
                          onPlayStateChange={setPlayerPlaying}
                          playerTime={playerTime} playerDuration={playerDuration} playerPlaying={playerPlaying}
                          editingLyrics={editingLyrics} editedLyrics={editedLyrics} editedTitle={editedTitle}
                          showLyrics={showLyrics}
                          setEditingLyrics={setEditingLyrics} setEditedLyrics={setEditedLyrics}
                          setEditedTitle={setEditedTitle} setShowLyrics={setShowLyrics}
                          onSaveLyricsEdit={handleSaveLyricsEdit}
                          showSheetMusic={showSheetMusic} sheetMusicLoading={sheetMusicLoading}
                          abcNotation={abcNotation} chartData={chartData} sheetChords={sheetChords}
                          onGenerateSheetMusic={() => handleGenerateSheetMusic()}
                          setShowSheetMusic={setShowSheetMusic}
                          mvLoading={mvLoading} mvProgress={mvProgress}
                          mvVideoUrl={mvVideoUrl} showMvPlayer={showMvPlayer}
                          onShare={handleShare} onCopyLink={handleCopyLink}
                          onSimilarSong={handleSimilarSong} copiedLink={copiedLink}
                        />
                      )}

                      {/* Lyrics during generating phase */}
                      {lyrics && !instrumental && phase === 'generating' && (
                        <div style={{ marginTop: 16 }}>
                          <button
                            onClick={() => setShowLyrics(!showLyrics)}
                            style={{
                              width: '100%', padding: '14px 16px', borderRadius: 16,
                              border: '1px solid var(--glass-border)', background: 'var(--glass-bg)',
                              backdropFilter: 'blur(12px)', color: 'var(--text)',
                              fontSize: 14, fontWeight: 600, cursor: 'pointer',
                              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            }}
                          >
                            <span>가사 보기 — {title}</span>
                          </button>
                          {showLyrics && (
                            <div style={{
                              marginTop: 8, padding: '18px', borderRadius: 16,
                              background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)',
                              backdropFilter: 'blur(12px)',
                            }}>
                              <div style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text-sec)', whiteSpace: 'pre-wrap', maxHeight: 300, overflowY: 'auto' }}>
                                {lyrics}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </GeneratingSection>
                  )}
                </motion.div>
              )}

              {activeTab === 'history' && (
                <motion.div
                  key="history"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                >
                  <HistorySection
                    history={history} user={user ? { id: user.id } : null} userId={userId}
                    onDelete={handleDelete} onTabChange={setActiveTab} formatDate={formatDate}
                    onGenerateSheetMusic={handleGenerateSheetMusic}
                    showSheetMusic={showSheetMusic} sheetMusicLoading={sheetMusicLoading}
                    chartData={chartData} sheetChords={sheetChords}
                    setShowSheetMusic={setShowSheetMusic} setChartData={setChartData}
                    loadingId={loadingId} loadingType={loadingType}
                  />
                </motion.div>
              )}

              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                >
                  <SettingsSection
                    vocal={vocal} voiceTone={voiceTone}
                    setVocal={setVocal} setVoiceTone={setVoiceTone}
                    credits={credits} isPro={isPro}
                    setShowUpgrade={setShowUpgrade}
                    setShowTerms={setShowTerms}
                    setShowPrivacy={setShowPrivacy}
                    setShowRefund={setShowRefund}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      {!showHero && (
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} historyCount={history.length} />
      )}
    </div>
  )
}
