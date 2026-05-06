'use client'
import { useState, useEffect } from 'react'

interface FeedbackButtonsProps {
  songId: string
  onSimilar?: () => void
}

type Feedback = 'up' | 'down' | null

function getFeedback(songId: string): Feedback {
  try {
    const val = localStorage.getItem(`feedback-${songId}`)
    return val === 'up' || val === 'down' ? val : null
  } catch {
    return null
  }
}

function setFeedback(songId: string, fb: Feedback) {
  try {
    if (fb) {
      localStorage.setItem(`feedback-${songId}`, fb)
    } else {
      localStorage.removeItem(`feedback-${songId}`)
    }
  } catch { /* ignore */ }
}

export default function FeedbackButtons({ songId, onSimilar }: FeedbackButtonsProps) {
  const [feedback, setFeedbackState] = useState<Feedback>(null)

  useEffect(() => {
    setFeedbackState(getFeedback(songId))
  }, [songId])

  const handleFeedback = (fb: Feedback) => {
    const newFb = feedback === fb ? null : fb
    setFeedbackState(newFb)
    setFeedback(songId, newFb)
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginRight: 4 }}>이 곡 어때요?</div>
      <button
        onClick={() => handleFeedback('up')}
        style={{
          padding: '8px 14px', borderRadius: 20,
          border: feedback === 'up' ? '1.5px solid rgba(52,211,153,0.4)' : '1px solid var(--glass-border)',
          background: feedback === 'up' ? 'rgba(52,211,153,0.1)' : 'var(--glass-bg)',
          color: feedback === 'up' ? 'var(--green)' : 'var(--text-sec)',
          fontSize: 13, cursor: 'pointer', minHeight: 36,
          display: 'flex', alignItems: 'center', gap: 5,
          transition: 'all 0.2s',
        }}
      >
        👍 좋아요
      </button>
      <button
        onClick={() => handleFeedback('down')}
        style={{
          padding: '8px 14px', borderRadius: 20,
          border: feedback === 'down' ? '1.5px solid rgba(248,113,113,0.4)' : '1px solid var(--glass-border)',
          background: feedback === 'down' ? 'rgba(248,113,113,0.06)' : 'var(--glass-bg)',
          color: feedback === 'down' ? 'var(--red)' : 'var(--text-sec)',
          fontSize: 13, cursor: 'pointer', minHeight: 36,
          display: 'flex', alignItems: 'center', gap: 5,
          transition: 'all 0.2s',
        }}
      >
        👎 아쉬워요
      </button>
      {onSimilar && (
        <button
          onClick={onSimilar}
          style={{
            padding: '8px 14px', borderRadius: 20,
            border: '1px solid rgba(139,92,246,0.2)',
            background: 'rgba(139,92,246,0.06)',
            color: 'var(--primary-dark)',
            fontSize: 13, cursor: 'pointer', minHeight: 36,
            display: 'flex', alignItems: 'center', gap: 5,
            transition: 'all 0.2s',
          }}
        >
          🔄 비슷한 곡
        </button>
      )}
    </div>
  )
}
