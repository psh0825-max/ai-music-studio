'use client'
import { useState, useEffect } from 'react'

const ONBOARDING_KEY = 'onboarding-done'

const steps = [
  {
    emoji: '\uD83C\uDFB8',
    title: '\uC7A5\uB974\uC640 \uBD84\uC704\uAE30\uB97C \uC120\uD0DD\uD558\uC138\uC694',
    desc: 'K-Pop, \uBC1C\uB77C\uB4DC, \uD799\uD569 \uB4F1 \uC6D0\uD558\uB294 \uC7A5\uB974\uC640\n\uBD84\uC704\uAE30\uB97C \uACE8\uB77C\uBCF4\uC138\uC694',
    gradient: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
    image: '/images/onboard-genre.webp',
  },
  {
    emoji: '\u2728',
    title: 'AI\uAC00 \uAC00\uC0AC\uB97C \uC791\uC131\uD574\uC694',
    desc: 'AI\uAC00 \uC120\uD0DD\uD55C \uC7A5\uB974\uC640 \uBD84\uC704\uAE30\uC5D0 \uB9DE\uB294\n\uAC00\uC0AC\uB97C \uC790\uB3D9\uC73C\uB85C \uB9CC\uB4E4\uC5B4\uC918\uC694',
    gradient: 'linear-gradient(135deg, #A855F7 0%, #EC4899 100%)',
    image: '/images/onboard-ai.webp',
  },
  {
    emoji: '\uD83C\uDFB5',
    title: '\uB098\uB9CC\uC758 \uC74C\uC545\uC774 \uC644\uC131!',
    desc: 'AI\uAC00 \uAC00\uC0AC\uC5D0 \uBA5C\uB85C\uB514\uB97C \uC785\uD600\n\uC138\uC0C1\uC5D0 \uD558\uB098\uBFD0\uC778 \uC74C\uC545\uC744 \uB9CC\uB4E4\uC5B4\uC918\uC694',
    gradient: 'linear-gradient(135deg, #EC4899 0%, #F97316 100%)',
    image: '/images/onboard-music.webp',
  },
]

export default function Onboarding() {
  const [visible, setVisible] = useState(false)
  const [step, setStep] = useState(0)
  const [dontShow, setDontShow] = useState(false)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem(ONBOARDING_KEY)) {
        setVisible(true)
      }
    } catch { /* ignore */ }
  }, [])

  const handleClose = () => {
    setExiting(true)
    if (dontShow) {
      try { localStorage.setItem(ONBOARDING_KEY, '1') } catch { /* ignore */ }
    }
    setTimeout(() => setVisible(false), 300)
  }

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1)
    } else {
      handleClose()
    }
  }

  const handleSkip = () => {
    try { localStorage.setItem(ONBOARDING_KEY, '1') } catch { /* ignore */ }
    setExiting(true)
    setTimeout(() => setVisible(false), 300)
  }

  if (!visible) return null

  const current = steps[step]

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.85)',
        backdropFilter: 'blur(12px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
        opacity: exiting ? 0 : 1,
        transition: 'opacity 0.3s ease',
      }}
    >
      <div
        style={{
          width: '100%', maxWidth: 380,
          background: 'var(--bg2)',
          borderRadius: 24,
          border: '1px solid var(--glass-border)',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
        }}
      >
        {/* Visual area */}
        <div
          style={{
            padding: '48px 32px 36px',
            background: current.gradient,
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Background image */}
          {current.image && (
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: `url(${current.image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.4,
            }} />
          )}
          {/* Dark overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.4) 100%)',
          }} />

          {/* Decorative elements */}
          <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', filter: 'blur(2px)' }} />
          <div style={{ position: 'absolute', bottom: -40, left: -20, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.07)', filter: 'blur(1px)' }} />

          <div
            key={step}
            className="fade-in-up"
            style={{ fontSize: 56, marginBottom: 16, position: 'relative' }}
          >
            {current.emoji}
          </div>
          <div
            key={`t-${step}`}
            className="fade-in-up"
            style={{
              fontSize: 20, fontWeight: 700, color: 'white',
              animationDelay: '100ms', position: 'relative',
            }}
          >
            {current.title}
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '28px 28px 24px' }}>
          <div
            key={`d-${step}`}
            className="fade-in"
            style={{
              fontSize: 14, color: 'var(--text-sec)',
              lineHeight: 1.7, textAlign: 'center',
              minHeight: 48, whiteSpace: 'pre-line',
            }}
          >
            {current.desc}
          </div>

          {/* Dots */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, margin: '24px 0' }}>
            {steps.map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === step ? 24 : 8, height: 8,
                  borderRadius: 4,
                  background: i === step ? 'var(--primary-gradient)' : 'rgba(255,255,255,0.12)',
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
            ))}
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            {step === 0 && (
              <button
                onClick={handleSkip}
                style={{
                  flex: 1, padding: '14px',
                  borderRadius: 14, border: '1px solid var(--glass-border)',
                  background: 'transparent', color: 'var(--text-muted)',
                  fontSize: 14, fontWeight: 500, cursor: 'pointer',
                  minHeight: 48,
                }}
              >
                {'\uAC74\uB108\uB6F0\uAE30'}
              </button>
            )}
            <button
              onClick={handleNext}
              style={{
                flex: 2, padding: '14px',
                borderRadius: 14, border: 'none',
                background: 'var(--primary-gradient)',
                color: 'white', fontSize: 15, fontWeight: 700,
                cursor: 'pointer', minHeight: 48,
                boxShadow: '0 4px 20px rgba(139,92,246,0.3)',
                transition: 'transform 0.2s',
              }}
            >
              {step === steps.length - 1 ? '\uC2DC\uC791\uD558\uAE30 \uD83C\uDF89' : '\uB2E4\uC74C'}
            </button>
          </div>

          {/* Don't show again */}
          <label
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 4, marginTop: 14, cursor: 'pointer',
              fontSize: 10, color: 'var(--text-muted)',
              opacity: 0.4,
            }}
          >
            <input
              type="checkbox"
              checked={dontShow}
              onChange={e => setDontShow(e.target.checked)}
              style={{
                accentColor: '#8B5CF6',
                width: 10, height: 10,
                cursor: 'pointer',
                margin: 0,
              }}
            />
            {'\uB2E4\uC2DC \uBCF4\uC9C0 \uC54A\uAE30'}
          </label>
        </div>
      </div>
    </div>
  )
}
