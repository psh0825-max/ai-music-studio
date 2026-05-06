'use client'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import AuthButton from '@/components/AuthButton'
import { MusicIcon, SparklesIcon } from '@/components/icons'

interface HeaderProps {
  credits: number
  isPro: boolean
  onOpenProfile: () => void
  onOpenUpgrade: () => void
}

export default function Header({ credits, isPro, onOpenProfile, onOpenUpgrade }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: scrolled ? 'rgba(10,10,15,0.97)' : 'rgba(10,10,15,0.88)',
        backdropFilter: scrolled ? 'blur(32px)' : 'blur(16px)',
        WebkitBackdropFilter: scrolled ? 'blur(32px)' : 'blur(16px)',
        borderBottom: `1px solid rgba(255,255,255,${scrolled ? '0.1' : '0.05'})`,
        padding: '10px 16px',
        paddingTop: 'max(10px, env(safe-area-inset-top, 10px))',
        boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,0.4), 0 0 40px rgba(139,92,246,0.06)' : 'none',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <motion.div
            whileTap={{ scale: 0.92 }}
            style={{
              width: 36, height: 36, borderRadius: 11,
              background: 'var(--primary-gradient)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(139,92,246,0.3)',
              position: 'relative',
            }}
          >
            <MusicIcon size={18} color="white" strokeWidth={1.8} />
          </motion.div>
          <div>
            <div style={{
              fontSize: 16, fontWeight: 800, color: 'var(--text)',
              lineHeight: 1, letterSpacing: '-0.3px',
            }}>
              Songbit
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, fontWeight: 500 }}>
              AI Music Studio
            </div>
          </div>
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {!isPro && (
            <motion.div
              whileTap={{ scale: 0.95 }}
              onClick={onOpenUpgrade}
              style={{
                background: 'rgba(139,92,246,0.1)',
                border: '1px solid rgba(139,92,246,0.2)',
                borderRadius: 14,
                padding: '5px 10px',
                display: 'flex', alignItems: 'center', gap: 5,
                cursor: 'pointer',
              }}
            >
              <div style={{
                width: 18, height: 18, borderRadius: '50%',
                background: 'var(--primary-gradient)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10, fontWeight: 800, color: 'white',
              }}>
                {credits}
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-sec)' }}>
                크레딧
              </span>
            </motion.div>
          )}
          {isPro && (
            <motion.div
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{
                background: 'linear-gradient(135deg, rgba(34,211,238,0.15), rgba(139,92,246,0.15))',
                border: '1px solid rgba(34,211,238,0.3)',
                borderRadius: 12,
                padding: '5px 10px',
                display: 'flex', alignItems: 'center', gap: 5,
              }}
            >
              <SparklesIcon size={13} color="#22d3ee" />
              <span style={{ fontSize: 11, fontWeight: 700, color: '#22d3ee' }}>PRO</span>
            </motion.div>
          )}
          <AuthButton onOpenProfile={onOpenProfile} onOpenUpgrade={onOpenUpgrade} />
        </div>
      </div>
    </motion.div>
  )
}
