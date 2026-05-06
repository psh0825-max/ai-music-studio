import { NextRequest, NextResponse } from 'next/server'
import { Storage } from '@google-cloud/storage'

const storage = new Storage()
const BUCKET = process.env.GCS_BUCKET_NAME || 'songbit-audio'

export async function POST(req: NextRequest) {
  try {
    const { songId, title, genre, mood, audioUrl, imageUrl, lyrics } = await req.json()
    
    if (!songId || !title || !audioUrl) {
      return NextResponse.json({ error: '필수 정보가 없습니다' }, { status: 400 })
    }

    const shareData = {
      title,
      genre: genre || '',
      mood: mood || '',
      audioUrl,
      imageUrl: imageUrl || '',
      lyrics: lyrics || '',
      createdAt: Date.now(),
    }

    const file = storage.bucket(BUCKET).file(`shares/${songId}.json`)
    await file.save(JSON.stringify(shareData), {
      contentType: 'application/json',
      metadata: { cacheControl: 'public, max-age=86400' },
    })

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://songbit.lightonpluslab.com'
    const shareUrl = `${baseUrl}/share/${songId}`
    return NextResponse.json({ shareUrl })
  } catch (err) {
    console.error('Share save error:', err)
    return NextResponse.json({ error: '공유 링크 생성 실패' }, { status: 500 })
  }
}
