'use client'
import { motion } from 'framer-motion'
import { MusicIcon, ClockIcon, SettingsIcon } from '@/components/icons'

export type TabId = 'create' | 'history' | 'settings'

interface BottomNavProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  historyCount: number
}

const tabs: { id: TabId; icon: React.ReactNode; label: string; primary?: boolean }[] = [
  { id: 'create', icon: <MusicIcon size={22} />, label: '만들기', primary: true },
  { id: 'history', icon: <ClockIcon size={20} />, label: '히스토리' },
  { id: 'settings', icon: <SettingsIcon size={20} />, label: '설정' },
]

export default function BottomNav({ activeTab, onTabChange, historyCount }: BottomNavProps) {
  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      style={{
        position: 'fixed',
        bottom: 12,
        left: 16,
        right: 16,
        width: 'calc(100% - 32px)',
        maxWidth: 480,
        margin: '0 auto',
        background: 'rgba(18,18,28,0.95)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 22,
        padding: '8px 6px',
        paddingBottom: 'max(8px, calc(env(safe-area-inset-bottom) + 8px))',
        zIndex: 100,
        boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(139,92,246,0.05)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around' }}>
        {tabs.map(tab => {
          const isActive = activeTab === tab.id
          const isPrimary = tab.primary

          if (isPrimary) {
            return (
              <motion.button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                whileTap={{ scale: 0.9 }}
                style={{
                  background: isActive ? 'var(--primary-gradient)' : 'rgba(139,92,246,0.12)',
                  border: isActive ? 'none' : '1px solid rgba(139,92,246,0.2)',
                  borderRadius: 16,
                  padding: '8px 20px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                  cursor: 'pointer',
                  color: 'white',
                  boxShadow: isActive ? '0 4px 16px rgba(139,92,246,0.35)' : 'none',
                  transition: 'all 0.25s',
                  minHeight: 48,
                }}
              >
                {tab.icon}
                <span style={{ fontSize: 10, fontWeight: 700 }}>{tab.label}</span>
              </motion.button>
            )
          }

          return (
            <motion.button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              whileTap={{ scale: 0.9 }}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '8px 16px',
                borderRadius: 14,
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                minHeight: 52,
                position: 'relative',
                transition: 'color 0.2s',
              }}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabDot"
                  style={{
                    position: 'absolute', top: 2,
                    width: 4, height: 4, borderRadius: '50%',
                    background: 'var(--primary)',
                    boxShadow: '0 0 8px var(--primary-glow)',
                  }}
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <motion.div animate={{ y: isActive ? -1 : 0 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }}>
                {tab.icon}
              </motion.div>
              <span style={{ fontSize: 10, fontWeight: isActive ? 600 : 500 }}>{tab.label}</span>
              {tab.id === 'history' && historyCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{
                    position: 'absolute', top: 0, right: 8,
                    width: 16, height: 16, borderRadius: '50%',
                    background: 'var(--accent2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 9, fontWeight: 700, color: 'white',
                    border: '2px solid rgba(18,18,28,0.95)',
                  }}
                >
                  {historyCount > 9 ? '9+' : historyCount}
                </motion.div>
              )}
            </motion.button>
          )
        })}
      </div>
    </motion.div>
  )
}
