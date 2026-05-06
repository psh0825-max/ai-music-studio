import { NextRequest, NextResponse } from 'next/server'

const SUNO_API_BASE = 'https://api.sunoapi.org'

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
      `${SUNO_API_BASE}/api/v1/mp4/record-info?taskId=${taskId}`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      }
    )

    if (!response.ok) {
      console.error('[MV Status] API error:', response.status)
      return NextResponse.json({ status: 'processing' })
    }

    const data = await response.json()
    console.log('[MV Status] Response:', JSON.stringify(data).slice(0, 500))

    if (data.code !== 200 || !data.data) {
      return NextResponse.json({ status: 'processing' })
    }

    const record = data.data
    const recordStatus = record.successFlag || record.status

    if (recordStatus === 'SUCCESS' || recordStatus === 'FIRST_SUCCESS') {
      // Try to find the video URL
      const videoUrl = record.response?.videoUrl
        || record.response?.mp4Url
        || record.videoUrl
        || record.mp4Url
        || null

      if (videoUrl) {
        return NextResponse.json({
          status: 'complete',
          videoUrl,
        })
      }

      // Check sunoData for video
      const sunoData = record.response?.sunoData
      if (sunoData && sunoData.length > 0) {
        const vid = sunoData[0].videoUrl || sunoData[0].mp4Url
        if (vid) {
          return NextResponse.json({
            status: 'complete',
            videoUrl: vid,
          })
        }
      }
    }

    if (recordStatus === 'CREATE_TASK_FAILED' || recordStatus === 'GENERATE_FAILED' || recordStatus === 'GENERATE_MP4_FAILED') {
      return NextResponse.json({
        status: 'error',
        error: record.errorMessage || 'MV 생성 실패',
      })
    }

    return NextResponse.json({ status: 'processing' })
  } catch (err) {
    console.error('[MV Status] Error:', err)
    return NextResponse.json({ status: 'processing' })
  }
}
