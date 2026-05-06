import { NextRequest, NextResponse } from 'next/server'

const SUNO_API_BASE = 'https://api.sunoapi.org'

// 간단한 rate limiting (메모리 기반)
const rateLimitMap = new Map<string, { count: number; lastReset: number }>()
const RATE_LIMIT_WINDOW = 60 * 1000 // 1분
const RATE_LIMIT_MAX = 3 // 1분에 3회

function getRateLimitKey(req: NextRequest): string {
  return req.headers.get('x-forwarded-for') || 
         req.headers.get('x-real-ip') || 
         'unknown'
}

function checkRateLimit(key: string): boolean {
  const now = Date.now()
  const userLimit = rateLimitMap.get(key)
  
  if (!userLimit || now - userLimit.lastReset > RATE_LIMIT_WINDOW) {
    rateLimitMap.set(key, { count: 1, lastReset: now })
    return true
  }
  
  if (userLimit.count >= RATE_LIMIT_MAX) {
    return false
  }
  
  userLimit.count++
  return true
}

export async function POST(req: NextRequest) {
  try {
    // Rate limiting 체크
    const clientKey = getRateLimitKey(req)
    if (!checkRateLimit(clientKey)) {
      return NextResponse.json({ 
        error: '요청이 너무 많습니다. 1분 후 다시 시도해주세요.' 
      }, { status: 429 })
    }

    const { title, lyrics, genre, mood, vocal, instrumental, model } = await req.json()

    const apiKey = process.env.SUNO_API_KEY
    if (!apiKey) {
      return NextResponse.json({
        error: 'SUNO_API_KEY가 설정되지 않았습니다.',
        demo: true,
      }, { status: 503 })
    }

    // 보컬 타입을 맨 앞에 배치 — Suno가 성별/보컬을 우선 반영하도록
    const stylePrompt = [vocal, mood, genre, 'Korean'].filter(Boolean).join(', ')
    const isInstrumental = instrumental === true
    const selectedModel = model === 'V4_5' ? 'V4_5' : 'V4'

    // Determine callback URL from environment or use a known deployed URL
    const callbackBase = process.env.CALLBACK_URL || 'https://ai-music-studio-1047636559780.asia-northeast3.run.app'
    const callBackUrl = `${callbackBase}/api/callback`

    const body: Record<string, unknown> = {
      style: stylePrompt,
      title: title || (isInstrumental ? 'Instrumental' : '무제'),
      customMode: true,
      instrumental: isInstrumental,
      model: selectedModel,
      callBackUrl,
    }

    // Only include prompt (lyrics) for non-instrumental
    // 보컬 태그를 가사 앞에 추가해서 Suno가 성별을 정확히 반영하도록
    if (!isInstrumental && lyrics) {
      const vocalTag = vocal?.includes('Male') && !vocal.includes('Female')
        ? '[Male Vocalist]\n'
        : vocal?.includes('Female') && !vocal.includes('Male')
          ? '[Female Vocalist]\n'
          : vocal?.includes('Duet')
            ? '[Male and Female Duet]\n'
            : ''
      body.prompt = vocalTag + lyrics
    }

    console.log('Suno API request:', JSON.stringify(body).slice(0, 500))

    const response = await fetch(`${SUNO_API_BASE}/api/v1/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    })

    const responseText = await response.text()
    console.log('Suno API response:', response.status, responseText.slice(0, 500))

    if (!response.ok) {
      // Parse specific errors
      if (response.status === 402 || responseText.includes('credit') || responseText.includes('quota')) {
        return NextResponse.json({ error: 'API 크레딧이 부족합니다. 관리자에게 문의해주세요.' }, { status: 402 })
      }
      if (response.status === 429) {
        return NextResponse.json({ error: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.' }, { status: 429 })
      }
      return NextResponse.json({ error: `음악 생성 API 오류 (${response.status})` }, { status: 500 })
    }

    let data
    try {
      data = JSON.parse(responseText)
    } catch {
      return NextResponse.json({ error: '음악 생성 응답을 처리할 수 없습니다' }, { status: 500 })
    }

    if (data.code === 429 || (data.msg && data.msg.toLowerCase().includes('credit'))) {
      return NextResponse.json({ error: 'API 크레딧이 부족합니다. 충전이 필요합니다.' }, { status: 402 })
    }

    if (data.code === 413 || (data.msg && data.msg.toLowerCase().includes('sensitive'))) {
      return NextResponse.json({ error: '부적절한 단어가 포함되어 있습니다. 다른 주제로 시도해주세요.' }, { status: 400 })
    }

    if (data.code !== 200 || !data.data?.taskId) {
      const msg = data.msg || '알 수 없는 오류'
      return NextResponse.json({ error: `음악 생성 오류: ${msg}` }, { status: 500 })
    }

    return NextResponse.json({
      taskId: data.data.taskId,
      status: 'processing',
    })
  } catch (err: unknown) {
    console.error('Song generation error:', err)
    const message = err instanceof Error ? err.message : 'Unknown error'
    if (message.includes('fetch') || message.includes('ECONNREFUSED')) {
      return NextResponse.json({ error: '외부 서비스에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.' }, { status: 503 })
    }
    return NextResponse.json({ error: '곡 생성 중 오류가 발생했습니다' }, { status: 500 })
  }
}
