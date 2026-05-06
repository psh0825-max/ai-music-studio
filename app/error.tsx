'use client'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div style={{
      minHeight: '100dvh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
      background: 'linear-gradient(180deg, #0a0a0f 0%, #12121a 100%)',
    }}>
      <div style={{ textAlign: 'center', maxWidth: 360 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🎵</div>
        <h1 style={{
          fontSize: 22, fontWeight: 700, color: '#f0f0f5',
          marginBottom: 8,
        }}>
          앗, 뭔가 잘못됐어요
        </h1>
        <p style={{
          fontSize: 14, color: '#a0a0b5', lineHeight: 1.6,
          marginBottom: 8,
        }}>
          일시적인 오류가 발생했어요.<br />
          잠시 후 다시 시도해주세요.
        </p>
        {error.message && (
          <p style={{
            fontSize: 12, color: '#606075', marginBottom: 24,
            padding: '8px 12px', borderRadius: 8,
            background: 'rgba(255,255,255,0.04)',
          }}>
            {error.message}
          </p>
        )}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button
            onClick={reset}
            style={{
              padding: '14px 28px', borderRadius: 14, border: 'none',
              background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
              color: 'white', fontSize: 15, fontWeight: 600,
              cursor: 'pointer', minHeight: 48,
              boxShadow: '0 4px 20px rgba(139,92,246,0.3)',
            }}
          >
            다시 시도
          </button>
          <a
            href="/"
            style={{
              padding: '14px 28px', borderRadius: 14,
              border: '1px solid rgba(255,255,255,0.08)',
              background: 'rgba(255,255,255,0.04)',
              color: '#a0a0b5', fontSize: 15, fontWeight: 600,
              textDecoration: 'none', minHeight: 48,
              display: 'flex', alignItems: 'center',
            }}
          >
            홈으로
          </a>
        </div>
      </div>
    </div>
  )
}
