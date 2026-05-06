export default function NotFoundPage() {
  return (
    <div style={{
      minHeight: '100dvh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
      background: 'linear-gradient(180deg, #0a0a0f 0%, #12121a 100%)',
    }}>
      <div style={{ textAlign: 'center', maxWidth: 360 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🎧</div>
        <h1 style={{
          fontSize: 56, fontWeight: 800, marginBottom: 8,
          background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          404
        </h1>
        <p style={{
          fontSize: 18, fontWeight: 600, color: '#f0f0f5',
          marginBottom: 8,
        }}>
          이 페이지는 존재하지 않아요
        </p>
        <p style={{
          fontSize: 14, color: '#a0a0b5', lineHeight: 1.6,
          marginBottom: 32,
        }}>
          찾으시는 음악이 여기엔 없지만,<br />
          새로운 음악을 만들어볼 수는 있어요! 🎵
        </p>
        <a
          href="/"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '14px 32px', borderRadius: 14, border: 'none',
            background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
            color: 'white', fontSize: 15, fontWeight: 600,
            textDecoration: 'none', minHeight: 48,
            boxShadow: '0 4px 20px rgba(139,92,246,0.3)',
          }}
        >
          🏠 홈으로 돌아가기
        </a>
      </div>
    </div>
  )
}
