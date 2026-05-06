'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { CHIP_GRADIENTS } from '@/lib/chip-colors'

// Check if chip image exists (built at deploy time)
const CHIP_IMAGE_PATH = '/chips/'

interface ChipOption {
  id: string
  label: string
  emoji: string
}

interface ChipSelectorProps {
  label: string
  icon?: React.ReactNode
  options: readonly ChipOption[]
  selected: string
  onSelect: (id: string) => void
}

export default function ChipSelector({ label, icon, options, selected, onSelect }: ChipSelectorProps) {
  const [expanded, setExpanded] = useState(false)
  const [justSelected, setJustSelected] = useState<string | null>(null)

  const selectedOption = options.find(o => o.id === selected)

  const handleSelect = (id: string) => {
    const newId = selected === id ? '' : id
    onSelect(newId)
    if (newId) {
      setJustSelected(newId)
      setTimeout(() => setJustSelected(null), 400)
    }
    setExpanded(false)
  }

  return (
    <div style={{ marginBottom: 16 }}>
      {/* Header */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        style={{
          width: '100%',
          padding: '10px 14px',
          borderRadius: 14,
          border: '1px solid var(--border-solid)',
          background: 'var(--glass-bg)',
          color: 'var(--text)',
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          backdropFilter: 'blur(8px)',
          transition: 'all 0.2s',
        }}
      >
        {icon}
        <span style={{ color: 'var(--text-sec)' }}>{label}</span>

        {selectedOption ? (
          <span style={{
            marginLeft: 4,
            padding: '3px 4px 3px 6px',
            borderRadius: 16,
            background: CHIP_GRADIENTS[selectedOption.id] || 'var(--primary-gradient)',
            fontSize: 12,
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            color: 'white',
            textShadow: '0 1px 2px rgba(0,0,0,0.3)',
          }}>
            <span style={{
              width: 20, height: 20, borderRadius: '50%',
              background: `url(${CHIP_IMAGE_PATH}${selectedOption.id}.webp) center/cover, rgba(255,255,255,0.2)`,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 0,
              border: '1px solid rgba(255,255,255,0.3)',
            }} />
            {selectedOption.label}
          </span>
        ) : (
          <span style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 400 }}>선택해주세요</span>
        )}

        <span style={{
          marginLeft: 'auto',
          fontSize: 10,
          color: 'var(--text-muted)',
          transition: 'transform 0.2s',
          transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
        }}>
          ▼
        </span>
      </button>

      {/* Chip list */}
      <div style={{
        maxHeight: expanded ? 500 : 0,
        overflow: 'hidden',
        transition: 'max-height 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          padding: expanded ? '12px 4px 4px' : '0 4px',
        }}>
          {options.map((opt) => {
            const active = selected === opt.id
            const isAnimating = justSelected === opt.id
            const gradient = CHIP_GRADIENTS[opt.id]

            return (
              <motion.button
                key={opt.id}
                type="button"
                onClick={() => handleSelect(opt.id)}
                animate={isAnimating ? { scale: [1, 1.08, 1] } : {}}
                transition={{ duration: 0.3 }}
                whileTap={{ scale: 0.93 }}
                style={{
                  padding: active ? '5px 12px 5px 5px' : '6px 12px 6px 6px',
                  borderRadius: 22,
                  border: active
                    ? '2px solid rgba(255,255,255,0.4)'
                    : '1px solid rgba(255,255,255,0.06)',
                  background: active
                    ? (gradient || 'var(--primary-gradient)')
                    : 'rgba(255,255,255,0.04)',
                  color: active ? 'white' : 'var(--text-sec)',
                  fontSize: 12,
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  minHeight: 36,
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: active
                    ? '0 0 20px rgba(139,92,246,0.35), 0 4px 12px rgba(0,0,0,0.2)'
                    : '0 1px 3px rgba(0,0,0,0.1)',
                  textShadow: active ? '0 1px 3px rgba(0,0,0,0.4)' : 'none',
                }}
              >
                {/* Icon circle with image */}
                <span style={{
                  width: active ? 28 : 26,
                  height: active ? 28 : 26,
                  borderRadius: '50%',
                  background: `url(${CHIP_IMAGE_PATH}${opt.id}.webp) center/cover, ${gradient || 'var(--primary-gradient)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 0,
                  flexShrink: 0,
                  boxShadow: active
                    ? '0 0 10px rgba(139,92,246,0.4), inset 0 0 6px rgba(255,255,255,0.15)'
                    : '0 2px 8px rgba(0,0,0,0.2)',
                  transition: 'all 0.25s',
                  position: 'relative',
                  zIndex: 1,
                  border: active ? '2px solid rgba(255,255,255,0.4)' : '1px solid rgba(255,255,255,0.1)',
                }} />
                <span style={{ position: 'relative', zIndex: 1 }}>{opt.label}</span>
                {/* Check mark */}
                {active && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    style={{
                      position: 'relative', zIndex: 1,
                      width: 16, height: 16,
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.3)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 9, fontWeight: 900,
                      marginLeft: 2,
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    ✓
                  </motion.span>
                )}
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
