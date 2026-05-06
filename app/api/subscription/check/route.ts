import { NextRequest, NextResponse } from 'next/server'

// 메모리 스토어 (추후 DB 전환)
// subscription/update에서 공유
import { subscriptionStore } from '../store'

// GET /api/subscription/check?email=xxx
// 이메일로 구독 상태 확인
export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get('email')
  if (!email) {
    return NextResponse.json({ error: 'email required' }, { status: 400 })
  }

  // 관리자 계정 (무제한)
  const ADMIN_EMAILS = ['psh0825@gmail.com', 'jaypark0825@gmail.com']
  if (ADMIN_EMAILS.includes(email.toLowerCase())) {
    return NextResponse.json({
      isPro: true,
      plan: 'admin',
      credits: 999,
    })
  }

  // 메모리 스토어에서 구독 상태 확인
  const sub = subscriptionStore.get(email.toLowerCase())
  if (sub && sub.isPro) {
    // 만료일 체크
    if (sub.expiresAt && new Date(sub.expiresAt) > new Date()) {
      return NextResponse.json({
        isPro: true,
        plan: sub.plan || 'pro',
        credits: 999,
        expiresAt: sub.expiresAt,
      })
    }
    // 만료됨
    if (sub.expiresAt && new Date(sub.expiresAt) <= new Date()) {
      subscriptionStore.delete(email.toLowerCase())
    }
  }

  // 기본 응답 (무료 사용자)
  // TODO: 토스페이먼츠 빌링 연동 후 DB에서 구독 상태 확인
  return NextResponse.json({
    isPro: false,
    plan: 'free',
    credits: 3,
  })
}
