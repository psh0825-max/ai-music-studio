const INITIAL_FREE_CREDITS = 3
const CREDITS_KEY = 'ai-music-credits'
const CREDITS_INIT_KEY = 'ai-music-credits-initialized'

// 간단한 난독화를 위한 base64 + 체크섬
function obfuscateValue(value: number): string {
  const checksum = (value * 7 + 23) % 997  // 간단한 체크섬
  return btoa(`${value}:${checksum}`)
}

function deobfuscateValue(encoded: string): number {
  try {
    if (!encoded || encoded.length === 0) return 0
    const decoded = atob(encoded)
    if (!decoded || !decoded.includes(':')) return 0
    const [valueStr, checksumStr] = decoded.split(':')
    const value = parseInt(valueStr, 10)
    const checksum = parseInt(checksumStr, 10)
    
    if (isNaN(value) || isNaN(checksum)) return 0
    
    // 체크섬 검증
    if ((value * 7 + 23) % 997 !== checksum) {
      console.warn('크레딧 데이터 무결성 오류 감지')
      return 0 // 조작된 것으로 판단
    }
    
    return Math.max(0, value)
  } catch {
    return 0
  }
}

function storageKey(userId?: string): string {
  return userId ? `${CREDITS_KEY}-${userId}` : CREDITS_KEY
}

function initKey(userId?: string): string {
  return userId ? `${CREDITS_INIT_KEY}-${userId}` : CREDITS_INIT_KEY
}

/** Ensure new users get their initial free credits */
function ensureInitialized(userId?: string): void {
  try {
    const ik = initKey(userId)
    const sk = storageKey(userId)
    const initVersion = localStorage.getItem(ik)
    // Version 3: 보안 강화 + 난독화 적용
    if (!initVersion || initVersion === '1' || initVersion === '2') {
      localStorage.setItem(sk, obfuscateValue(INITIAL_FREE_CREDITS))
      localStorage.setItem(ik, '4')  // bump to v4
    } else if (initVersion === '3') {
      // v3 → v4 마이그레이션: base64 판별 버그로 0 크레딧 된 사용자 복구
      const raw = localStorage.getItem(sk)
      if (!raw || raw.length === 0) {
        localStorage.setItem(sk, obfuscateValue(INITIAL_FREE_CREDITS))
        localStorage.setItem(ik, '4')
      } else {
        // 기존 데이터가 정상인지 검증
        const val = deobfuscateValue(raw)
        if (val === 0) {
          // 데이터 손상 — 평문 숫자가 base64로 잘못 처리된 경우
          const plainNum = Number(raw)
          if (isNaN(plainNum) || String(Math.floor(plainNum)) !== raw.trim()) {
            // base64인데 0 반환 = 초기화 실패했던 것 → 재초기화
            localStorage.setItem(sk, obfuscateValue(INITIAL_FREE_CREDITS))
          }
        }
        localStorage.setItem(ik, '4')
      }
    }
  } catch { /* ignore */ }
}

/** Get current credit balance */
export function getCredits(userId?: string): number {
  try {
    ensureInitialized(userId)
    const raw = localStorage.getItem(storageKey(userId))
    if (!raw) return 0
    
    // base64 값인지 평문 숫자인지 판별
    // base64에는 ':'가 없으므로, 디코딩 후 ':' 존재 여부로 판별
    const plainNum = Number(raw)
    if (!isNaN(plainNum) && String(plainNum) === raw.trim()) {
      // 순수 숫자 (기존 평문) → 난독화 업그레이드
      const val = Math.max(0, Math.floor(plainNum))
      localStorage.setItem(storageKey(userId), obfuscateValue(val))
      return val
    }
    
    // base64 난독화된 값
    return deobfuscateValue(raw)
  } catch {
    return 0
  }
}

/** Consume 1 credit. Returns false if insufficient. */
export function consumeCredit(userId?: string, isPro = false): boolean {
  if (isPro) return true
  const current = getCredits(userId)
  if (current <= 0) return false
  try {
    localStorage.setItem(storageKey(userId), obfuscateValue(current - 1))
  } catch { /* ignore */ }
  return true
}

/** Check if user can generate */
export function canGenerate(userId?: string, isPro = false): boolean {
  if (isPro) return true
  return getCredits(userId) > 0
}

/** Add credits (for future payment integration) */
export function addCredits(amount: number, userId?: string): void {
  try {
    ensureInitialized(userId)
    const current = getCredits(userId)
    localStorage.setItem(storageKey(userId), obfuscateValue(current + amount))
  } catch { /* ignore */ }
}

export const INITIAL_CREDITS = INITIAL_FREE_CREDITS
