import { NextRequest, NextResponse } from 'next/server'

// 토스페이먼츠 결제 승인 API
export async function POST(req: NextRequest) {
  try {
    const { paymentKey, orderId, amount } = await req.json()

    if (!paymentKey || !orderId || !amount) {
      return NextResponse.json({ error: '필수 파라미터가 없습니다.' }, { status: 400 })
    }

    const secretKey = process.env.TOSS_SECRET_KEY
    if (!secretKey) {
      return NextResponse.json({ error: '결제 설정 오류' }, { status: 500 })
    }

    // 토스페이먼츠 승인 API 호출
    const response = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(secretKey + ':').toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('Toss confirm error:', data)
      return NextResponse.json({ 
        error: data.message || '결제 승인 실패',
        code: data.code,
      }, { status: response.status })
    }

    // 결제 성공 — 크레딧 충전 처리
    // orderId 형식: SONGBIT_{userId}_{packId}_{timestamp}
    const parts = orderId.split('_')
    const packId = parts[2] // starter, standard, premium

    const PACKS: Record<string, number> = {
      starter: 11,   // 10+1 보너스
      standard: 23,  // 20+3 보너스
      premium: 70,   // 60+10 보너스
    }

    const credits = PACKS[packId] || 0

    console.log(`Payment confirmed: ${orderId}, amount: ${amount}, credits: ${credits}, paymentKey: ${paymentKey}`)

    return NextResponse.json({
      success: true,
      credits,
      orderId,
      paymentKey,
      amount: data.totalAmount,
      method: data.method,
      approvedAt: data.approvedAt,
    })
  } catch (err) {
    console.error('Payment confirm error:', err)
    return NextResponse.json({ error: '결제 처리 중 오류 발생' }, { status: 500 })
  }
}
