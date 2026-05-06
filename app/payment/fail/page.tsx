'use client'
import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense } from 'react'

function FailContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const code = searchParams.get('code')
  const message = searchParams.get('message')

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <div className="bg-[#1a1a2e]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 max-w-md w-full text-center">
        <div className="text-6xl mb-4">😢</div>
        <h1 className="text-2xl font-bold text-white mb-2">결제 실패</h1>
        <p className="text-red-300 mb-2">{message || '결제가 취소되었습니다.'}</p>
        {code && <p className="text-white/40 text-sm mb-6">에러 코드: {code}</p>}
        <button
          onClick={() => router.push('/')}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:opacity-90 transition"
        >
          돌아가기
        </button>
      </div>
    </div>
  )
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full" />
      </div>
    }>
      <FailContent />
    </Suspense>
  )
}
