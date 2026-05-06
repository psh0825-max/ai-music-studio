'use client'
import { motion } from 'framer-motion'
import { VOCALS, VOICE_TONES } from '@/lib/constants'
import { VERSION, CONTACT_EMAIL, SUPPORT_URL } from '@/lib/version'
import { MicIcon } from '@/components/icons'

interface SettingsSectionProps {
  vocal: string
  voiceTone: string
  setVocal: (v: string) => void
  setVoiceTone: (v: string) => void
  credits: number
  isPro: boolean
  setShowUpgrade: (v: boolean) => void
  setShowTerms: (v: boolean) => void
  setShowPrivacy: (v: boolean) => void
  setShowRefund: (v: boolean) => void
}

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const } },
}

export default function SettingsSection(props: SettingsSectionProps) {
  const {
    vocal, voiceTone, setVocal, setVoiceTone,
    credits, isPro, setShowUpgrade,
    setShowTerms, setShowPrivacy, setShowRefund,
  } = props

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 20, textAlign: 'center' }}
      >
        <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>
          ⚙️ 설정
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-sec)' }}>
          보컬과 기본값을 설정하세요
        </p>
      </motion.div>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        {/* Default Vocal Settings */}
        <motion.div variants={item} className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{
            fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 12,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <MicIcon size={18} color="var(--primary)" />
            기본 보컬 설정
          </h3>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 8, display: 'block' }}>
              보컬 타입
            </label>
            <select
              value={vocal}
              onChange={e => setVocal(e.target.value)}
              style={{
                width: '100%', padding: '12px 16px', borderRadius: 12,
                border: '1px solid var(--border-solid)',
                background: 'var(--glass-bg)', color: 'var(--text)',
                fontSize: 14, outline: 'none', cursor: 'pointer',
              }}
            >
              {VOCALS.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
            </select>
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 8, display: 'block' }}>
              목소리 톤
            </label>
            <select
              value={voiceTone}
              onChange={e => setVoiceTone(e.target.value)}
              style={{
                width: '100%', padding: '12px 16px', borderRadius: 12,
                border: '1px solid var(--border-solid)',
                background: 'var(--glass-bg)', color: 'var(--text)',
                fontSize: 14, outline: 'none', cursor: 'pointer',
              }}
            >
              {VOICE_TONES.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
            </select>
          </div>
        </motion.div>

        {/* Credit Info */}
        <motion.div variants={item} className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{
            fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 12,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            💎 크레딧 정보
          </h3>

          {isPro ? (
            <div style={{
              padding: '16px', borderRadius: 12,
              background: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(236,72,153,0.06) 100%)',
              border: '1px solid rgba(139,92,246,0.2)',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 20, marginBottom: 8 }}>✨</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--primary-dark)', marginBottom: 4 }}>관리자 계정</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>무제한으로 음악을 만들 수 있어요</div>
            </div>
          ) : (
            <div style={{
              padding: '16px', borderRadius: 12,
              background: credits <= 1 ? 'rgba(251,191,36,0.08)' : 'rgba(139,92,246,0.06)',
              border: `1px solid ${credits <= 1 ? 'rgba(251,191,36,0.15)' : 'rgba(139,92,246,0.1)'}`,
              textAlign: 'center',
            }}>
              <div style={{
                fontSize: 24, fontWeight: 800,
                color: credits === 0 ? 'var(--red)' : 'var(--text)',
                marginBottom: 8,
              }}>
                {credits}곡
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                남은 크레딧
              </div>
              <motion.button
                whileTap={{ scale: 0.97 }}
                whileHover={{ scale: 1.01 }}
                onClick={() => setShowUpgrade(true)}
                style={{
                  width: '100%', padding: '12px', borderRadius: 10, border: 'none',
                  background: 'linear-gradient(135deg, #fbbf24, #f59e0b)', color: '#0a0a0f',
                  fontSize: 14, fontWeight: 700, cursor: 'pointer',
                  boxShadow: '0 4px 16px rgba(251,191,36,0.3)',
                }}
              >
                크레딧 충전하기
              </motion.button>
            </div>
          )}
        </motion.div>

        {/* Legal & About */}
        <motion.div variants={item} className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{
            fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 16,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            📋 앱 정보
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[
              { label: '이용약관', onClick: () => setShowTerms(true) },
              { label: '개인정보처리방침', onClick: () => setShowPrivacy(true) },
              { label: '환불정책', onClick: () => setShowRefund(true) },
            ].map((item, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.98, backgroundColor: 'rgba(255,255,255,0.04)' }}
                onClick={item.onClick}
                style={{
                  width: '100%', padding: '14px 0',
                  background: 'none', border: 'none',
                  borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                  color: 'var(--text)', fontSize: 14, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}
              >
                <span>{item.label}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: 16 }}>›</span>
              </motion.button>
            ))}
          </div>

          <div style={{
            marginTop: 16, padding: '12px', borderRadius: 10,
            background: 'rgba(255,255,255,0.02)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
              Songbit v{VERSION}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', opacity: 0.6 }}>
              © 2026 LightOn Plus Lab
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 8 }}>
              <a href={SUPPORT_URL} style={{
                color: 'var(--primary-dark)', fontSize: 11, textDecoration: 'none',
                minHeight: 'auto', minWidth: 'auto',
              }}>문의하기</a>
              <a href={`mailto:${CONTACT_EMAIL}`} style={{
                color: 'var(--primary-dark)', fontSize: 11, textDecoration: 'none',
                minHeight: 'auto', minWidth: 'auto',
              }}>피드백</a>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
