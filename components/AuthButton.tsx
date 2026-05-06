'use client'
import { useState, useRef, useEffect } from 'react'
import { useAuth, GoogleLogin } from '@/lib/auth'

interface AuthButtonProps {
  onOpenProfile?: () => void
  onOpenUpgrade?: () => void
}

export default function AuthButton({ onOpenProfile, onOpenUpgrade }: AuthButtonProps) {
  const { user, login, logout, isLoading, isPro } = useAuth()
  const [showDropdown, setShowDropdown] = useState(false)
  const [showLoginPopup, setShowLoginPopup] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
        setShowLoginPopup(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (isLoading) return null

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '1047636559780-cqi5bu9o853etpaciihjgrmtda95q2j4.apps.googleusercontent.com'

  return (
    <div ref={dropdownRef} style={{ position: 'relative' }}>
      {user ? (
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          style={{
            width: 36, height: 36, borderRadius: '50%',
            border: isPro ? '2px solid #a78bfa' : '2px solid rgba(139,92,246,0.4)',
            background: 'none', cursor: 'pointer', padding: 0,
            overflow: 'hidden', minHeight: 36,
            transition: 'border-color 0.2s',
            boxShadow: isPro ? '0 0 12px rgba(139,92,246,0.4)' : 'none',
          }}
        >
          {user.picture ? (
            <img
              src={user.picture}
              alt={user.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              referrerPolicy="no-referrer"
            />
          ) : (
            <div style={{
              width: '100%', height: '100%',
              background: 'var(--primary-gradient)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontSize: 14, fontWeight: 700,
            }}>
              {user.name.charAt(0)}
            </div>
          )}
        </button>
      ) : (
        <button
          onClick={() => setShowLoginPopup(!showLoginPopup)}
          style={{
            padding: '8px 14px', borderRadius: 20,
            border: '1px solid var(--glass-border)',
            background: 'var(--glass-bg)',
            backdropFilter: 'blur(12px)',
            color: 'var(--text-sec)', fontSize: 13, fontWeight: 500,
            cursor: 'pointer', minHeight: 36,
            display: 'flex', alignItems: 'center', gap: 6,
            transition: 'all 0.2s',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          로그인
        </button>
      )}

      {/* Login popup */}
      {showLoginPopup && !user && (
        <div
          className="fade-in"
          style={{
            position: 'absolute', top: '100%', right: 0, marginTop: 8,
            padding: '20px',
            borderRadius: 16,
            background: 'var(--bg3)',
            border: '1px solid var(--glass-border)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
            zIndex: 1000,
            minWidth: 260,
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
            로그인
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.5 }}>
            로그인하면 생성 기록이 저장돼요
          </div>
          {clientId ? (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <GoogleLogin
                onSuccess={(resp) => { login(resp); setShowLoginPopup(false) }}
                onError={() => {}}
                theme="filled_black"
                size="large"
                shape="pill"
                text="signin_with"
                locale="ko"
              />
            </div>
          ) : (
            <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '12px 0' }}>
              Google 로그인이 설정되지 않았어요
            </div>
          )}
        </div>
      )}

      {/* User dropdown */}
      {showDropdown && user && (
        <div
          className="fade-in"
          style={{
            position: 'absolute', top: '100%', right: 0, marginTop: 8,
            padding: '16px',
            borderRadius: 16,
            background: 'var(--bg3)',
            border: '1px solid var(--glass-border)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
            zIndex: 1000,
            minWidth: 220,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid var(--glass-border)' }}>
            {user.picture ? (
              <img
                src={user.picture}
                alt=""
                style={{ width: 40, height: 40, borderRadius: '50%' }}
                referrerPolicy="no-referrer"
              />
            ) : (
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'var(--primary-gradient)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontSize: 16, fontWeight: 700,
              }}>
                {user.name.charAt(0)}
              </div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}>
                {user.name}
                {isPro && (
                  <span style={{
                    fontSize: 9, fontWeight: 700, color: 'white',
                    padding: '1px 6px', borderRadius: 4,
                    background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                    flexShrink: 0,
                  }}>PRO</span>
                )}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email}
              </div>
            </div>
          </div>

          <button
            onClick={() => { onOpenProfile?.(); setShowDropdown(false) }}
            style={{
              width: '100%', padding: '10px 12px', borderRadius: 10,
              border: 'none', background: 'rgba(255,255,255,0.04)',
              color: 'var(--text-sec)', fontSize: 13, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8,
              marginBottom: 6, transition: 'background 0.2s',
              minHeight: 40,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
            </svg>
            내 프로필 · 설정
          </button>

          {!isPro && (
            <button
              onClick={() => { onOpenUpgrade?.(); setShowDropdown(false) }}
              style={{
                width: '100%', padding: '10px 12px', borderRadius: 10,
                border: 'none',
                background: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(236,72,153,0.06) 100%)',
                color: '#c084fc', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 8,
                marginBottom: 6, transition: 'background 0.2s',
                minHeight: 40,
              }}
            >
              <span style={{ fontSize: 14 }}>🎵</span>
              크레딧 충전
            </button>
          )}

          <button
            onClick={() => { logout(); setShowDropdown(false) }}
            style={{
              width: '100%', padding: '10px 12px', borderRadius: 10,
              border: 'none', background: 'rgba(248,113,113,0.06)',
              color: 'var(--red)', fontSize: 13, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8,
              transition: 'background 0.2s',
              minHeight: 40,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16,17 21,12 16,7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            로그아웃
          </button>
        </div>
      )}
    </div>
  )
}
