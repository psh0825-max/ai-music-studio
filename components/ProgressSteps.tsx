'use client'
import { useEffect, useState } from 'react'
import { CheckIcon, ErrorIcon, ClockIcon, SparklesIcon, MusicIcon, WaveformIcon } from './icons'

export type StepStatus = 'waiting' | 'active' | 'done' | 'error'

interface Step {
  label: string
  emoji: string
  icon?: React.ReactNode
  status: StepStatus
  detail?: string
}

interface ProgressStepsProps {
  steps: Step[]
}

// Fun facts to show during generation
const musicFacts = [
  "🎵 평균 K-Pop 노래는 3분 30초입니다",
  "🎸 AI가 가사의 감정을 분석해서 적절한 코드 진행을 선택해요",
  "🎤 세계에서 가장 짧은 노래는 1.316초예요",
  "🎹 음악은 도파민 분비를 촉진해서 기분을 좋게 만들어줘요",
  "🎼 베토벤의 9번 교향곡은 70분 동안 연주되는 웅장한 곡이에요",
  "🎺 AI가 분석한 조화로운 멜로디와 가사를 조합하고 있어요",
  "🥁 리듬감 있는 비트가 기억에 더 오래 남는다고 해요",
  "🎶 음악을 들을 때 뇌의 여러 영역이 동시에 활성화돼요",
  "🎻 클래식 음악을 들으면 집중력이 향상된다는 연구 결과가 있어요",
  "🎧 AI가 당신만을 위한 특별한 멜로디를 완성하고 있어요"
]

function ElapsedTimer() {
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setElapsed(e => e + 1), 1000)
    return () => clearInterval(t)
  }, [])
  const m = Math.floor(elapsed / 60)
  const s = elapsed % 60
  return (
    <span style={{
      fontSize: 12, color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums',
      display: 'flex', alignItems: 'center', gap: 6,
    }}>
      <ClockIcon size={14} color="var(--text-muted)" />
      {m}:{s.toString().padStart(2, '0')} 경과
    </span>
  )
}

function FunFact() {
  const [factIndex, setFactIndex] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setFactIndex(prev => (prev + 1) % musicFacts.length)
        setVisible(true)
      }, 300)
    }, 4000) // Change fact every 4 seconds

    return () => clearInterval(interval)
  }, [])

  return (
    <div
      style={{
        padding: '12px 16px',
        borderRadius: 14,
        background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(236,72,153,0.05) 100%)',
        border: '1px solid rgba(139,92,246,0.1)',
        margin: '16px 0',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease',
      }}
    >
      <div style={{
        fontSize: 13,
        color: 'var(--text-sec)',
        lineHeight: 1.5,
        textAlign: 'center',
        fontWeight: 500,
      }}>
        {musicFacts[factIndex]}
      </div>
    </div>
  )
}

function WaveformAnimation() {
  const bars = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    height: 12 + Math.random() * 20,
    delay: i * 0.1,
  }))

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      height: 40,
      margin: '16px 0',
    }}>
      {bars.map(bar => (
        <div
          key={bar.id}
          style={{
            width: 3,
            borderRadius: 2,
            background: 'linear-gradient(to top, var(--primary), var(--accent2))',
            animation: `waveBar 1.5s ease-in-out infinite`,
            animationDelay: `${bar.delay}s`,
            height: bar.height,
            opacity: 0.7,
          }}
        />
      ))}
    </div>
  )
}

export default function ProgressSteps({ steps }: ProgressStepsProps) {
  const anyActive = steps.some(s => s.status === 'active')
  const activeStepIndex = steps.findIndex(s => s.status === 'active')

  return (
    <div
      className="glass-card"
      style={{
        padding: '28px',
        position: 'relative',
        overflow: 'hidden',
        background: anyActive 
          ? 'linear-gradient(135deg, rgba(139,92,246,0.04) 0%, rgba(236,72,153,0.02) 100%)' 
          : 'var(--glass-bg)',
      }}
    >
      {/* Background animated gradient for active state */}
      {anyActive && (
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `
            radial-gradient(circle at 20% 80%, rgba(139,92,246,0.08) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(236,72,153,0.06) 0%, transparent 50%)
          `,
          opacity: 0.5,
          animation: 'gradientShift 8s ease infinite',
        }} />
      )}

      {/* Header */}
      <div style={{
        textAlign: 'center',
        marginBottom: 24,
        position: 'relative',
        zIndex: 2,
      }}>
        <div style={{
          width: 60,
          height: 60,
          borderRadius: '50%',
          background: anyActive ? 'var(--primary-gradient)' : 'var(--glass-bg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 12px',
          border: `2px solid ${anyActive ? 'transparent' : 'var(--glass-border)'}`,
          boxShadow: anyActive ? '0 8px 32px rgba(139,92,246,0.3)' : 'none',
          animation: anyActive ? 'pulseGlow 3s ease infinite' : 'none',
        }}>
          {anyActive ? (
            <SparklesIcon size={24} color="white" />
          ) : (
            <MusicIcon size={24} color="var(--text-muted)" />
          )}
        </div>
        <h3 style={{
          fontSize: 18,
          fontWeight: 800,
          color: 'var(--text)',
          marginBottom: 6,
        }}>
          {anyActive ? 'AI가 음악을 만들고 있어요' : '음악 생성 단계'}
        </h3>
        <p style={{
          fontSize: 13,
          color: 'var(--text-sec)',
        }}>
          {anyActive ? '잠시만 기다려주세요' : '단계별로 진행됩니다'}
        </p>
      </div>

      {/* Timeline */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        {/* Progress bar background */}
        <div style={{
          position: 'absolute',
          left: 18,
          top: 18,
          bottom: 0,
          width: 2,
          background: 'rgba(255,255,255,0.08)',
          borderRadius: 1,
        }} />

        {steps.map((step, i) => {
          const isLast = i === steps.length - 1
          const isActive = step.status === 'active'
          const isDone = step.status === 'done'
          const isError = step.status === 'error'

          return (
            <div key={i} style={{ display: 'flex', gap: 16, position: 'relative', marginBottom: isLast ? 0 : 24 }}>
              {/* Timeline node */}
              <div style={{
                position: 'relative',
                zIndex: 3,
              }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 
                      isDone ? 'linear-gradient(135deg, var(--green), #10b981)' :
                      isActive ? 'var(--primary-gradient)' :
                      isError ? 'linear-gradient(135deg, var(--red), #dc2626)' :
                      'var(--glass-bg)',
                    border: `2px solid ${
                      isDone ? 'var(--green)' :
                      isActive ? 'transparent' :
                      isError ? 'var(--red)' :
                      'var(--glass-border)'
                    }`,
                    boxShadow: 
                      isDone ? '0 4px 20px rgba(52,211,153,0.3)' :
                      isActive ? '0 4px 20px rgba(139,92,246,0.4)' :
                      isError ? '0 4px 20px rgba(248,113,113,0.3)' :
                      'none',
                    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                    animation: isActive ? 'pulseGlow 2s ease infinite' : 'none',
                    transform: isActive ? 'scale(1.1)' : 'scale(1)',
                  }}
                >
                  {isDone ? (
                    <CheckIcon size={18} color="white" strokeWidth={2.5} />
                  ) : isError ? (
                    <ErrorIcon size={18} color="white" strokeWidth={2.5} />
                  ) : isActive ? (
                    <div style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      border: '2.5px solid white',
                      borderTopColor: 'transparent',
                      animation: 'spin 1s linear infinite',
                    }} />
                  ) : (
                    <span style={{ fontSize: 16, opacity: 0.6 }}>{step.emoji}</span>
                  )}
                </div>

                {/* Progress line for completed steps */}
                {isDone && !isLast && (
                  <div style={{
                    position: 'absolute',
                    left: 17,
                    top: 36,
                    width: 2,
                    height: 24,
                    background: 'linear-gradient(to bottom, var(--green), rgba(52,211,153,0.3))',
                    borderRadius: 1,
                    animation: 'fadeIn 0.5s ease',
                  }} />
                )}
              </div>

              {/* Content */}
              <div style={{ flex: 1, paddingTop: 4 }}>
                <div style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: 
                    isDone ? 'var(--green)' :
                    isActive ? 'var(--text)' :
                    isError ? 'var(--red)' :
                    'var(--text-muted)',
                  marginBottom: 4,
                  transition: 'all 0.3s ease',
                  letterSpacing: '0.01em',
                }}>
                  {step.label}
                </div>

                {step.detail && (
                  <div style={{
                    fontSize: 13,
                    color: isActive ? 'var(--text-sec)' : 'var(--text-muted)',
                    lineHeight: 1.5,
                    animation: isActive ? 'progressPulse 2s ease infinite' : 'none',
                    fontWeight: isActive ? 500 : 400,
                  }}>
                    {step.detail}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Fun elements during active generation */}
      {anyActive && (
        <div style={{ position: 'relative', zIndex: 2 }}>
          {/* Waveform animation */}
          <WaveformAnimation />
          
          {/* Fun facts */}
          <FunFact />
          
          {/* Timer and estimate */}
          <div style={{
            marginTop: 20,
            paddingTop: 20,
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <ElapsedTimer />
            <div style={{
              fontSize: 12,
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}>
              <WaveformIcon size={14} color="var(--primary)" />
              2~4분 소요
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
