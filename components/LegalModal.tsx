'use client'

interface LegalModalProps {
  type: 'terms' | 'privacy' | 'refund'
  open: boolean
  onClose: () => void
}

const termsContent = `
제1조 (목적)
이 약관은 lightonpluslab(이하 "회사")이 제공하는 AI 뮤직 스튜디오 서비스(이하 "서비스")의 이용조건 및 절차를 규정합니다.

제2조 (서비스 내용)
1. 본 서비스는 AI 기술을 활용한 음악 생성 서비스입니다.
2. 사용자가 선택한 장르, 분위기, 키워드를 바탕으로 AI가 가사를 작성하고 음악을 생성합니다.
3. 무료 사용자는 가입 시 30곡의 무료 크레딧을 제공받습니다.

제3조 (AI 생성 콘텐츠)
1. AI가 생성한 가사와 음악의 저작권은 관련 법률에 따릅니다.
2. 생성된 콘텐츠는 개인적 용도로 자유롭게 사용할 수 있습니다.
3. 상업적 이용 시 별도의 이용약관을 추가로 확인해주세요.

제4조 (크레딧 및 결제)
1. 음악 생성은 크레딧을 소모하며, 곡당 500원 상당의 크레딧이 소모됩니다.
2. 크레딧은 충전팩을 통해 구매할 수 있습니다.
3. 결제는 안전한 결제 시스템을 통해 처리됩니다.
4. 크레딧의 유효기간은 없으며, 계정 삭제 시까지 유지됩니다.

제5조 (환불 정책)
1. 미사용 크레딧에 대해서는 결제 후 7일 이내 전액 환불이 가능합니다.
2. 부분 사용한 경우 사용분을 차감한 잔여 크레딧에 대해 환불이 가능합니다.
3. 전액 사용한 크레딧은 환불이 불가능합니다.
4. 무료로 제공된 크레딧은 환불 대상에서 제외됩니다.
5. 환불 요청은 lightonpluslab@gmail.com으로 연락바랍니다.

제6조 (이용 제한)
1. 부적절하거나 불법적인 콘텐츠 생성을 금지합니다.
2. 서비스를 악용하여 과도한 트래픽을 발생시키는 행위를 금지합니다.
3. 회사는 약관 위반 시 서비스 이용을 제한할 수 있습니다.

제7조 (면책)
1. AI가 생성한 콘텐츠의 정확성이나 품질을 보증하지 않습니다.
2. 서비스 이용으로 인한 직접적·간접적 손해에 대해 책임지지 않습니다.
3. 서비스는 "있는 그대로(AS-IS)" 제공됩니다.

제8조 (기타)
본 약관은 2026년 1월 1일부터 시행됩니다.
`.trim()

const privacyContent = `
1. 수집하는 개인정보

Google 로그인 시:
- 이름, 이메일 주소, 프로필 사진 URL
- Google 계정 고유 식별자(sub)

결제 시:
- 결제 서비스 제공업체를 통한 결제 정보 처리
- 환불 처리를 위한 결제 내역 (제3자 결제 업체에서 관리)

※ 비밀번호 및 신용카드 정보는 직접 수집하지 않습니다.

2. 개인정보 저장 방식

- 모든 개인정보는 사용자의 브라우저(localStorage)에만 저장됩니다.
- 서버에 개인정보를 전송하거나 저장하지 않습니다.
- 브라우저 데이터를 삭제하면 모든 정보가 즉시 삭제됩니다.
- 결제 정보는 제3자 결제 서비스를 통해 안전하게 처리됩니다.

3. 개인정보 이용 목적

- 서비스 로그인 및 사용자 식별
- 음악 생성 기록 관리 (사용자별 히스토리)
- 크레딧 사용량 및 충전 내역 관리
- 결제 처리 및 환불 처리
- 고객 지원 및 문의 응답

4. 제3자 제공

- 음악 생성을 위해 외부 AI 서비스를 이용합니다.
- 가사 생성을 위해 Google Gemini AI를 이용합니다.
- 결제 처리를 위해 결제 서비스 제공업체를 이용합니다.
- 위 서비스에 최소한의 필요 정보만 전달됩니다.

5. 쿠키 및 추적

- 본 서비스는 자체 쿠키를 사용하지 않습니다.
- Google 로그인 과정에서 Google의 쿠키가 사용될 수 있습니다.
- 결제 과정에서 결제 업체의 쿠키가 사용될 수 있습니다.

6. 개인정보 삭제

- 프로필 설정에서 "전체 기록 삭제"를 통해 삭제할 수 있습니다.
- 로그아웃 시 로그인 정보가 브라우저에서 제거됩니다.
- 환불 및 회계 처리를 위한 결제 내역은 법적 보존 기간에 따라 관리됩니다.

7. 문의

서비스 관련 문의: lightonpluslab@gmail.com

시행일: 2026년 1월 1일
`.trim()

const refundContent = `
Songbit 환불 정책

1. 환불 대상 및 조건

✅ 환불 가능한 경우:
• 미사용 크레딧: 결제 후 7일 이내, 미사용분에 대해 전액 환불
• 부분 사용: 사용한 크레딧을 차감한 잔여분에 대해 환불
• 서비스 오류로 인한 크레딧 소모: 즉시 환불 또는 보상

❌ 환불 불가한 경우:
• 전액 사용한 크레딧
• 무료로 제공받은 크레딧 (가입 시 30곡 등)
• 결제 후 7일 경과한 미사용 크레딧

2. 환불 금액 계산

예시:
• 스탠다드 팩 구매 (22곡/10,000원): 5곡 사용 시
• 환불 금액: (22-5) × 455원 = 7,735원

3. 환불 신청 방법

📧 이메일 신청: lightonpluslab@gmail.com
📝 필수 정보:
• 결제자 이름 및 이메일
• 결제 일시 및 금액
• 환불 요청 사유
• 현재 크레딧 사용량

4. 환불 처리 일정

• 환불 접수: 영업일 기준 1일 이내 확인
• 환불 처리: 접수 후 3~5 영업일 이내
• 환불 방법: 원결제 수단으로 환불

5. 주의사항

• 환불 처리 중에는 계정이 일시 제한될 수 있습니다.
• 허위 신청 시 서비스 이용이 제한될 수 있습니다.
• 환불 후 동일 사용자의 재가입은 제한될 수 있습니다.

6. 문의

환불 관련 문의: lightonpluslab@gmail.com
평일 10:00-18:00 (한국 시간 기준)

📍 라이트온 플러스 랩 (LightOn+ Lab)
시행일: 2026년 3월 16일
`.trim()

export default function LegalModal({ type, open, onClose }: LegalModalProps) {
  if (!open) return null

  const title = type === 'terms' ? '이용약관' : type === 'privacy' ? '개인정보처리방침' : '환불 정책'
  const content = type === 'terms' ? termsContent : type === 'privacy' ? privacyContent : refundContent
  const emoji = type === 'terms' ? '📋' : type === 'privacy' ? '🔒' : '💳'

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="fade-in-up"
        style={{
          width: '100%', maxWidth: 420,
          maxHeight: '80vh',
          background: 'var(--bg2)',
          borderRadius: 20,
          border: '1px solid var(--glass-border)',
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '18px 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid var(--glass-border)',
          flexShrink: 0,
        }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>
            {emoji} {title}
          </div>
          <button
            onClick={onClose}
            style={{
              width: 30, height: 30, borderRadius: 8,
              border: 'none', background: 'rgba(255,255,255,0.06)',
              color: 'var(--text-sec)', fontSize: 16, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              minHeight: 30,
            }}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div style={{
          flex: 1, overflowY: 'auto', padding: '20px 24px',
          fontSize: 13, lineHeight: 1.8, color: 'var(--text-sec)',
          whiteSpace: 'pre-line',
        }}>
          {content}
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--glass-border)', flexShrink: 0 }}>
          <button
            onClick={onClose}
            style={{
              width: '100%', padding: '13px',
              borderRadius: 12, border: 'none',
              background: 'var(--primary-gradient)',
              color: 'white', fontSize: 14, fontWeight: 600,
              cursor: 'pointer', minHeight: 44,
            }}
          >
            확인
          </button>
        </div>
      </div>
    </div>
  )
}
