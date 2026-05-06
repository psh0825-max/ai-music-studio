import { NextRequest, NextResponse } from 'next/server'
import { VertexAI } from '@google-cloud/vertexai'

// Rate limiting (메모리 기반)
const rateLimitMap = new Map<string, { count: number; lastReset: number }>()
const RATE_LIMIT_WINDOW = 60 * 1000 // 1분
const RATE_LIMIT_MAX = 5 // 1분에 5회 (가사는 좀 더 여유롭게)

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

async function generateLyricsWithOpenAI(genre: string, mood: string, theme: string, keywords: string): Promise<{ title: string; lyrics: string } | null> {
  try {
    const openaiKey = process.env.OPENAI_API_KEY
    if (!openaiKey) return null

    const prompt = `당신은 전문 작사가입니다. 아래 조건에 **정확히** 맞는 한국어 노래 가사를 작성해주세요.

장르: ${genre || '자유'}
분위기: ${mood || '자유'} ← ⚠️ 이 분위기가 가사 전체에 반드시 반영되어야 합니다!
주제: ${theme || '자유'}
${keywords ? `키워드/추가 요청: ${keywords}` : ''}

중요 규칙:
1. **분위기가 가장 중요합니다!** "${mood}" 느낌이 가사 전체에 일관되게 나타나야 합니다.
   - "희망찬"이면 밝고 긍정적인 단어만 사용 (슬픈 단어 금지!)
   - "슬픈"이면 감성적이고 우울한 톤
   - "신나는"이면 에너지 넘치는 표현
2. 1절, 후렴, 2절, 후렴, 브릿지, 마지막 후렴 구조
3. 각 섹션을 [Verse 1], [Chorus], [Verse 2], [Bridge] 등으로 표시
4. 자연스럽고 감성적인 한국어 가사
5. 총 길이: 약 200~300자
6. 노래 제목도 첫 줄에 작성 (형식: 제목: xxx) — 제목도 분위기에 맞게!

가사만 출력하세요.`

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1000,
        temperature: 0.8,
      }),
    })

    if (!response.ok) return null

    const data = await response.json()
    const text = data.choices?.[0]?.message?.content || ''

    const titleMatch = text.match(/제목[:\s]*(.+)/m)
    const title = titleMatch ? titleMatch[1].trim() : '무제'
    const lyrics = text.replace(/제목[:\s]*.+\n?/, '').trim()

    return { title, lyrics }
  } catch {
    return null
  }
}

async function generateLyricsWithGemini(genre: string, mood: string, theme: string, keywords: string): Promise<{ title: string; lyrics: string }> {
  const vertexAI = new VertexAI({
    project: 'momoi-486213',
    location: 'asia-northeast3',
  })

  const model = vertexAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

  const prompt = `당신은 전문 작사가입니다. 아래 조건에 **정확히** 맞는 한국어 노래 가사를 작성해주세요.

장르: ${genre || '자유'}
분위기: ${mood || '자유'} ← ⚠️ 이 분위기가 가사 전체에 반드시 반영되어야 합니다!
주제: ${theme || '자유'}
${keywords ? `키워드/추가 요청: ${keywords}` : ''}

중요 규칙:
1. **분위기가 가장 중요합니다!** "${mood}" 느낌이 가사 전체에 일관되게 나타나야 합니다.
   - "희망찬"이면 밝고 긍정적인 단어만 사용 (슬픈 단어 금지!)
   - "슬픈"이면 감성적이고 우울한 톤
   - "신나는"이면 에너지 넘치는 표현
2. 1절, 후렴, 2절, 후렴, 브릿지, 마지막 후렴 구조
3. 각 섹션을 [Verse 1], [Chorus], [Verse 2], [Bridge] 등으로 표시
4. 자연스럽고 감성적인 한국어 가사
5. 총 길이: 약 200~300자
6. 노래 제목도 첫 줄에 작성 (형식: 제목: xxx) — 제목도 분위기에 맞게!

가사만 출력하세요.`

  const result = await model.generateContent(prompt)
  const text = result.response?.candidates?.[0]?.content?.parts?.[0]?.text || ''

  const titleMatch = text.match(/제목[:\s]*(.+)/m)
  const title = titleMatch ? titleMatch[1].trim() : '무제'
  const lyrics = text.replace(/제목[:\s]*.+\n?/, '').trim()

  return { title, lyrics }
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

    const { genre, mood, theme, keywords } = await req.json()

    // Try GPT-4o-mini first
    const openaiResult = await generateLyricsWithOpenAI(genre, mood, theme, keywords)
    if (openaiResult) {
      return NextResponse.json(openaiResult)
    }

    // Fallback to Gemini
    const geminiResult = await generateLyricsWithGemini(genre, mood, theme, keywords)
    return NextResponse.json(geminiResult)
  } catch (err: unknown) {
    console.error('Lyrics generation error:', err)
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: '가사 생성에 실패했습니다: ' + message }, { status: 500 })
  }
}
