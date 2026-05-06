import { NextRequest, NextResponse } from 'next/server'
import { subscriptionStore, type SubscriptionEntry } from '../store'

// POST /api/subscription/update
// 결제 성공 시 구독 상태 업데이트
export async function POST(req: NextRequest) {
  try {
    const { email, plan, orderId, paymentKey, durationDays } = await req.json()

    if (!email) {
      return NextResponse.json({ error: 'email required' }, { status: 400 })
    }

    // 구독 기간 (기본 30일)
    const days = durationDays || 30
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + days)

    const entry: SubscriptionEntry = {
      isPro: true,
      plan: plan || 'pro',
      credits: 999,
      expiresAt: expiresAt.toISOString(),
      updatedAt: new Date().toISOString(),
      orderId,
      paymentKey,
    }

    subscriptionStore.set(email.toLowerCase(), entry)

    console.log(`[Subscription] Updated: ${email} → Pro until ${expiresAt.toISOString()}`)

    return NextResponse.json({
      success: true,
      email: email.toLowerCase(),
      isPro: true,
      plan: entry.plan,
      expiresAt: entry.expiresAt,
    })
  } catch (err) {
    console.error('[Subscription] Update error:', err)
    return NextResponse.json({ error: '구독 업데이트 실패' }, { status: 500 })
  }
}
