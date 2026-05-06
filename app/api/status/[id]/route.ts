import { NextRequest, NextResponse } from 'next/server'
import { uploadAudioToGCS, generateAudioFileName } from '@/lib/gcs-storage'

const SUNO_API_BASE = 'https://api.sunoapi.org'

// In-memory cache to prevent duplicate uploads
const uploadCache = new Map<string, string>()

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: taskId } = await params
    const apiKey = process.env.SUNO_API_KEY

    if (!apiKey) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 503 })
    }

    const response = await fetch(
      `${SUNO_API_BASE}/api/v1/generate/record-info?taskId=${taskId}`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      }
    )

    if (!response.ok) {
      return NextResponse.json({ error: 'Status check failed' }, { status: 500 })
    }

    const data = await response.json()

    if (data.code !== 200 || !data.data) {
      return NextResponse.json({ status: 'processing' })
    }

    const record = data.data
    const sunoData = record.response?.sunoData

    function getBestAudioUrl(song: Record<string, string | null>) {
      // Priority: audioUrl (mp3 direct) > sourceStreamAudioUrl (suno CDN) > streamAudioUrl
      if (song.audioUrl && song.audioUrl.length > 10) return song.audioUrl
      if (song.sourceStreamAudioUrl) return song.sourceStreamAudioUrl
      if (song.streamAudioUrl) return song.streamAudioUrl
      return null
    }

    if ((record.status === 'SUCCESS' || record.status === 'FIRST_SUCCESS') && sunoData && sunoData.length > 0) {
      const song = sunoData[0]
      const bestUrl = getBestAudioUrl(song)
      
      if (bestUrl) {
        let permanentUrl = bestUrl
        
        // Check if we need to upload to permanent storage
        if (bestUrl.includes('tempfile.aiquickdraw.com') || bestUrl.includes('suno.com')) {
          // Check cache first
          const cacheKey = `${taskId}_${song.id}`
          if (uploadCache.has(cacheKey)) {
            permanentUrl = uploadCache.get(cacheKey)!
          } else {
            try {
              // Upload to GCS for permanent storage
              const fileName = generateAudioFileName(taskId, song.title)
              permanentUrl = await uploadAudioToGCS(bestUrl, fileName)
              
              // Cache the permanent URL
              uploadCache.set(cacheKey, permanentUrl)
              
              console.log(`Permanently stored audio: ${bestUrl} -> ${permanentUrl}`)
            } catch (error) {
              console.error('Failed to upload to permanent storage:', error)
              // Fallback to original URL if upload fails
              permanentUrl = bestUrl
            }
          }
        }
        
        return NextResponse.json({
          status: 'complete',
          audioUrl: permanentUrl,
          originalUrl: bestUrl !== permanentUrl ? bestUrl : undefined,
          title: song.title,
          duration: song.duration || 0,
          imageUrl: song.imageUrl || song.sourceImageUrl,
          audioId: song.id || '',
          taskId: taskId,
          isPermanent: permanentUrl !== bestUrl,
        })
      }
    }

    if (record.status === 'CREATE_TASK_FAILED' || record.status === 'GENERATE_AUDIO_FAILED') {
      return NextResponse.json({
        status: 'error',
        error: record.errorMessage || '생성 실패',
      })
    }

    if (record.status === 'SENSITIVE_WORD_ERROR') {
      return NextResponse.json({
        status: 'error',
        error: '부적절한 단어가 포함되어 있습니다.',
      })
    }

    return NextResponse.json({ status: 'processing' })
  } catch (err: unknown) {
    console.error('Status check error:', err)
    return NextResponse.json({ error: 'Status check failed' }, { status: 500 })
  }
}
