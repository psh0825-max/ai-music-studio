'use client'
import { useState, useMemo } from 'react'
import { useAuth } from '@/lib/auth'
import { getHistory } from '@/lib/storage'
import { SongHistory } from '@/lib/constants'

interface ProfileModalProps {
  open: boolean
  onClose: () => void
}

export default function ProfileModal({ open, onClose }: ProfileModalProps) {
  const { user, isPro } = useAuth()
  const [showConfirmClear, setShowConfirmClear] = useState(false)
  const [cleared, setCleared] = useState(false)

  const history = useMemo(() => {
    if (!open) return []
    return getHistory(user?.id)
  }, [open, user?.id, cleared])

  const genreDistribution = useMemo(() => {
    const counts: Record<string, number> = {}
    history.forEach((s: SongHistory) => {
      if (s.genre) counts[s.genre] = (counts[s.genre] || 0) + 1
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
  }, [history])

  const maxCount = genreDistribution.length > 0 ? genreDistribution[0][1] : 0

  const handleClearHistory = () => {
    try {
      const key = user?.id ? `ai-music-history-${user.id}` : 'ai-music-history'
      localStorage.removeItem(key)
      setCleared(c => !c)
      setShowConfirmClear(false)
    } catch { /* ignore */ }
  }

  if (!open) return null

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9998,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="slide-up"
        style={{
          width: '100%', maxWidth: 448,
          maxHeight: '85vh',
          background: 'var(--bg2)',
          borderRadius: '24px 24px 0 0',
          border: '1px solid var(--glass-border)',
          borderBottom: 'none',
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px 16px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid var(--glass-border)',
          flexShrink: 0,
        }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>프로필 · 설정</div>
          <button
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: 10,
              border: 'none', background: 'rgba(255,255,255,0.06)',
              color: 'var(--text-sec)', fontSize: 18, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              minHeight: 32,
            }}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px 32px' }}>
          {/* User Info */}
          {user && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 16,
              padding: '20px', borderRadius: 16,
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
              marginBottom: 24,
            }}>
              {user.picture ? (
                <img
                  src={user.picture}
                  alt=""
                  style={{ width: 56, height: 56, borderRadius: '50%', border: '2px solid rgba(139,92,246,0.3)' }}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div style={{
                  width: 56, height: 56, borderRadius: '50%',
                  background: 'var(--primary-gradient)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontSize: 22, fontWeight: 700,
                }}>
                  {user.name.charAt(0)}
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>{user.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{user.email}</div>
                <div style={{
                  marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '3px 10px', borderRadius: 8,
                  background: isPro
                    ? 'linear-gradient(135deg, rgba(139,92,246,0.25) 0%, rgba(236,72,153,0.15) 100%)'
                    : 'rgba(139,92,246,0.12)',
                  fontSize: 11, fontWeight: 600,
                  color: isPro ? '#c084fc' : 'var(--primary-dark)',
                }}>
                  {isPro ? '✨ Pro 플랜' : '무료 플랜'}
                </div>
              </div>
            </div>
          )}

          {!user && (
            <div style={{
              padding: '24px', borderRadius: 16,
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
              marginBottom: 24, textAlign: 'center',
            }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>👤</div>
              <div style={{ fontSize: 14, color: 'var(--text-sec)' }}>게스트 모드</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>로그인하면 기록이 저장돼요</div>
            </div>
          )}

          {/* Stats */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              📊 생성 통계
            </div>
            <div style={{
              padding: '18px', borderRadius: 16,
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
            }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 16 }}>
                <span style={{ fontSize: 32, fontWeight: 800, color: 'var(--text)' }}>{history.length}</span>
                <span style={{ fontSize: 13, color: 'var(--text-sec)' }}>곡 생성됨</span>
              </div>

              {genreDistribution.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {genreDistribution.map(([genre, count]) => (
                    <div key={genre}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>{genre}</span>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{count}곡</span>
                      </div>
                      <div style={{
                        height: 6, borderRadius: 3,
                        background: 'rgba(255,255,255,0.06)',
                        overflow: 'hidden',
                      }}>
                        <div style={{
                          height: '100%', borderRadius: 3,
                          background: 'var(--primary-gradient)',
                          width: `${(count / maxCount) * 100}%`,
                          transition: 'width 0.5s ease',
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '8px 0' }}>
                  아직 생성 기록이 없어요
                </div>
              )}
            </div>
          </div>

          {/* Data management */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              🗂️ 데이터 관리
            </div>
            <div style={{
              padding: '18px', borderRadius: 16,
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
            }}>
              {!showConfirmClear ? (
                <button
                  onClick={() => setShowConfirmClear(true)}
                  style={{
                    width: '100%', padding: '12px',
                    borderRadius: 12, border: '1px solid rgba(248,113,113,0.2)',
                    background: 'rgba(248,113,113,0.06)',
                    color: 'var(--red)', fontSize: 13, fontWeight: 500,
                    cursor: 'pointer', minHeight: 44,
                  }}
                >
                  🗑️ 전체 기록 삭제
                </button>
              ) : (
                <div>
                  <div style={{ fontSize: 13, color: 'var(--red)', marginBottom: 12, textAlign: 'center' }}>
                    정말 모든 기록을 삭제할까요?<br />
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>이 작업은 되돌릴 수 없어요</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => setShowConfirmClear(false)}
                      style={{
                        flex: 1, padding: '11px', borderRadius: 10,
                        border: '1px solid var(--glass-border)', background: 'transparent',
                        color: 'var(--text-sec)', fontSize: 13, cursor: 'pointer', minHeight: 40,
                      }}
                    >
                      취소
                    </button>
                    <button
                      onClick={handleClearHistory}
                      style={{
                        flex: 1, padding: '11px', borderRadius: 10,
                        border: 'none', background: 'rgba(248,113,113,0.15)',
                        color: 'var(--red)', fontSize: 13, fontWeight: 600, cursor: 'pointer', minHeight: 40,
                      }}
                    >
                      삭제하기
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* App info */}
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              ℹ️ 앱 정보
            </div>
            <div style={{
              padding: '18px', borderRadius: 16,
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: 'var(--text-sec)' }}>버전</span>
                <span style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>1.0.0</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: 'var(--text-sec)' }}>만든이</span>
                <span style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>lightonpluslab</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--text-sec)' }}>AI 엔진</span>
                <span style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>Gemini + Suno</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
