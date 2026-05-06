import { NextRequest, NextResponse } from 'next/server'

export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const { title, lyrics, genre, mood } = await req.json()

    if (!title && !lyrics) {
      return NextResponse.json(
        { error: '제목 또는 가사가 필요합니다' },
        { status: 400 }
      )
    }

    const prompt = `You are a professional music arranger. Create a chord chart for this song.

Title: ${title || 'Untitled'}
Genre: ${genre || 'Pop'}
Mood: ${mood || 'Moderate'}

Lyrics:
${lyrics || '(instrumental)'}

Output a JSON object with this exact structure:
{
  "sections": [
    {
      "name": "Verse 1",
      "lines": [
        { "lyrics": "가사 한 줄", "chords": ["Am", "F", "C", "G"] }
      ]
    }
  ],
  "key": "C",
  "tempo": "120 BPM",
  "feel": "4/4 Moderate groove"
}

Rules:
- Split lyrics into logical sections (Verse, Chorus, Bridge, Outro etc.)
- Each line gets 2-4 chord symbols that fit the genre style
- Chords should be musically coherent progressions
- Use genre-appropriate chords (e.g., jazz: 7th/9th chords, pop: major/minor triads)
- Output ONLY valid JSON, no explanations or markdown`

    const tokenRes = await fetch(
      'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
      { headers: { 'Metadata-Flavor': 'Google' } }
    )
    const { access_token } = await tokenRes.json()

    const apiUrl = `https://asia-northeast3-aiplatform.googleapis.com/v1/projects/momoi-486213/locations/asia-northeast3/publishers/google/models/gemini-2.5-flash:generateContent`

    const apiRes = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 4096,
          temperature: 0.7,
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    })

    if (!apiRes.ok) {
      const errText = await apiRes.text()
      console.error('Vertex API error:', apiRes.status, errText)
      throw new Error(`Vertex API ${apiRes.status}`)
    }

    const data = await apiRes.json()
    const text = data.candidates?.[0]?.content?.parts?.find((p: Record<string, unknown>) => p.text)?.text || ''

    let chartData
    try {
      chartData = JSON.parse(text)
    } catch {
      // Try to extract JSON from text
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        chartData = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('JSON 파싱 실패')
      }
    }

    // Extract all unique chords
    const allChords: string[] = []
    for (const section of chartData.sections || []) {
      for (const line of section.lines || []) {
        for (const chord of line.chords || []) {
          if (!allChords.includes(chord)) allChords.push(chord)
        }
      }
    }

    return NextResponse.json({
      chart: chartData,
      chords: allChords,
      title: title || 'Untitled',
    })
  } catch (err: unknown) {
    console.error('Chord chart error:', err)
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json(
      { error: '코드 차트 생성 실패: ' + message },
      { status: 500 }
    )
  }
}
