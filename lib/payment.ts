import { loadTossPayments } from '@tosspayments/tosspayments-sdk'

const CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || 'test_ck_EP59LybZ8BBXX0en4Mb486GYo7pR'

export interface CreditPack {
  id: string
  name: string
  songs: number
  bonus: number
  total: number
  price: number
  unitPrice: number
}

export const CREDIT_PACKS: CreditPack[] = [
  { id: 'starter', name: '\uC2A4\uD0C0\uD130', songs: 10, bonus: 1, total: 11, price: 5000, unitPrice: 455 },
  { id: 'standard', name: '\uC2A4\uD0E0\uB2E4\uB4DC', songs: 20, bonus: 3, total: 23, price: 10000, unitPrice: 435 },
  { id: 'premium', name: '\uD504\uB9AC\uBBF8\uC5C4', songs: 60, bonus: 10, total: 70, price: 30000, unitPrice: 429 },
]

export async function requestPayment(pack: CreditPack, userId?: string) {
  const tossPayments = await loadTossPayments(CLIENT_KEY)
  const payment = tossPayments.payment({ customerKey: userId || 'anonymous' })
  
  const orderId = `SONGBIT_${userId || 'anon'}_${pack.id}_${Date.now()}`
  
  await payment.requestPayment({
    method: 'CARD',
    amount: { currency: 'KRW', value: pack.price },
    orderId,
    orderName: `Songbit ${pack.name} \uD329 (${pack.total}\uACE1)`,
    successUrl: `${window.location.origin}/payment/success`,
    failUrl: `${window.location.origin}/payment/fail`,
  })
}
