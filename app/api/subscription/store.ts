// 구독 상태 메모리 스토어
// ⚠️ 서버 재시작 시 초기화됨 — 추후 Firestore/DB로 전환 필요

export interface SubscriptionEntry {
  isPro: boolean
  plan: string       // 'pro' | 'admin' | 'free'
  credits: number
  expiresAt?: string  // ISO 날짜
  updatedAt: string
  orderId?: string
  paymentKey?: string
}

// Map<email, SubscriptionEntry>
export const subscriptionStore = new Map<string, SubscriptionEntry>()
