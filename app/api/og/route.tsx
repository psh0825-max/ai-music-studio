import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'

export const runtime = 'edge'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const title = searchParams.get('title') ?? 'Songbit — AI 뮤직 스튜디오'
    const description = searchParams.get('description') ?? '장르와 분위기만 고르면 AI가 나만의 음악을 만들어줘요'

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#0a0a0f',
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 25%, #a855f7 50%, #c084fc 75%, #e879f9 100%)',
            padding: 40,
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Oxygen, Ubuntu, Cantarell, Fira Sans, Droid Sans, Helvetica Neue, sans-serif',
          }}
        >
          {/* 로고/아이콘 영역 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: 24,
              padding: 24,
              marginBottom: 40,
              backdropFilter: 'blur(10px)',
            }}
          >
            <div
              style={{
                fontSize: 80,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 120,
                height: 120,
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                borderRadius: 20,
                color: 'white',
              }}
            >
              🎵
            </div>
          </div>

          {/* 제목 */}
          <div
            style={{
              fontSize: 64,
              fontWeight: 'bold',
              color: 'white',
              textAlign: 'center',
              marginBottom: 20,
              textShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
              lineHeight: 1.1,
            }}
          >
            {title}
          </div>

          {/* 설명 */}
          <div
            style={{
              fontSize: 32,
              color: 'rgba(255, 255, 255, 0.9)',
              textAlign: 'center',
              maxWidth: 1000,
              lineHeight: 1.3,
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
            }}
          >
            {description}
          </div>

          {/* 하단 브랜드 */}
          <div
            style={{
              position: 'absolute',
              bottom: 40,
              right: 40,
              fontSize: 24,
              color: 'rgba(255, 255, 255, 0.7)',
              fontWeight: 500,
            }}
          >
            LightOn+ Lab
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      },
    )
  } catch (e: any) {
    console.log(`${e.message}`)
    return new Response(`Failed to generate the image`, {
      status: 500,
    })
  }
}