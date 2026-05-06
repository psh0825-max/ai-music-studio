'use client'
import { motion } from 'framer-motion'
import ProgressSteps, { StepStatus } from '@/components/ProgressSteps'
import { RefreshIcon } from '@/components/icons'

interface GeneratingSectionProps {
  steps: { label: string; emoji: string; status: StepStatus; detail: string }[]
  phase: 'generating' | 'done' | 'error'
  errorMsg: string
  onReset: () => void
  children?: React.ReactNode // for lyrics, audio player, etc.
}

export default function GeneratingSection({ steps, phase, errorMsg, onReset, children }: GeneratingSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <ProgressSteps steps={steps} />

      {/* Children: lyrics, audio player, sheet music, etc. */}
      {children}

      {/* Error message */}
      {phase === 'error' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          style={{
            marginTop: 16, padding: '16px 18px',
            borderRadius: 16,
            background: 'rgba(248,113,113,0.06)',
            border: '1px solid rgba(248,113,113,0.15)',
            fontSize: 13, color: 'var(--red)', lineHeight: 1.6,
          }}
        >
          <div style={{
            fontWeight: 600, marginBottom: 4,
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            오류가 발생했어요
          </div>
          {errorMsg}
        </motion.div>
      )}

      {/* Reset button */}
      {(phase === 'done' || phase === 'error') && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          whileTap={{ scale: 0.97 }}
          whileHover={{ scale: 1.01 }}
          onClick={onReset}
          style={{
            width: '100%', marginTop: 16, padding: '14px',
            borderRadius: 16,
            border: '1px solid var(--glass-border)',
            background: 'var(--glass-bg)',
            backdropFilter: 'blur(12px)',
            color: 'var(--text)',
            fontSize: 15, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'border-color 0.2s, background 0.2s',
          }}
        >
          <RefreshIcon size={18} />
          새 음악 만들기
        </motion.button>
      )}
    </motion.div>
  )
}
