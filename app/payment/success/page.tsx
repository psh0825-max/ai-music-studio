'use client'
import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense } from 'react'
import { addCredits } from '@/lib/usage'

function SuccessContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const [credits, setCreditsState] = useState(0)
  const confirmedRef = useRef(false)

  useEffect(() => {
    if (confirmedRef.current) return
    confirmedRef.current = true

    const paymentKey = searchParams.get('paymentKey')
    const orderId = searchParams.get('orderId')
    const amount = searchParams.get('amount')

    if (!paymentKey || !orderId || !amount) {
      setStatus('error')
      setMessage('결제 정보가 없습니다.')
      return
    }

    // 서버에서 결제 승인
    fetch('/api/payment/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentKey, orderId, amount: Number(amount) }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          // 크레딧 추가
          addCredits(data.credits)
          setCreditsState(data.credits)
          setStatus('success')
          setMessage(`${data.credits}곡이 충전되었습니다!`)
        } else {
          setStatus('error')
          setMessage(data.error || '결제 승인 실패')
        }
      })
      .catch(() => {
        setStatus('error')
        setMessage('결제 처리 중 오류가 발생했습니다.')
      })
  }, [searchParams])

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-white text-lg">결제 확인 중...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <div className="bg-[#1a1a2e]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 max-w-md w-full text-center">
        {status === 'success' ? (
          <>
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="text-2xl font-bold text-white mb-2">결제 완료!</h1>
            <p className="text-purple-300 text-lg mb-6">{message}</p>
            <div className="bg-purple-500/20 rounded-xl p-4 mb-6">
              <p className="text-white/60 text-sm">충전된 크레딧</p>
              <p className="text-3xl font-bold text-purple-400">+{credits}곡</p>
            </div>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4">😢</div>
            <h1 className="text-2xl font-bold text-white mb-2">결제 실패</h1>
            <p className="text-red-300 text-lg mb-6">{message}</p>
          </>
        )}
        <button
          onClick={() => router.push('/')}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:opacity-90 transition"
        >
          홈으로 돌아가기
        </button>
      </div>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  )
}
