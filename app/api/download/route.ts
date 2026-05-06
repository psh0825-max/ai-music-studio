import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get('url')
  const title = req.nextUrl.searchParams.get('title') || 'music'
  const stream = req.nextUrl.searchParams.get('stream')

  if (!url) {
    return NextResponse.json({ error: 'URL required' }, { status: 400 })
  }

  try {
    new URL(url)
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 })
  }

  try {
    // Pass through Range header for seeking support
    const headers: Record<string, string> = {
      'User-Agent': 'AI-Music-Studio/1.0',
    }
    const rangeHeader = req.headers.get('range')
    if (rangeHeader) {
      headers['Range'] = rangeHeader
    }

    const response = await fetch(url, { headers })

    if (!response.ok && response.status !== 206) {
      console.error('Upstream error:', response.status, url)
      return NextResponse.json({ error: `Upstream ${response.status}` }, { status: 502 })
    }

    // Pass through the response as a stream (no buffering!)
    const responseHeaders: Record<string, string> = {
      'Content-Type': response.headers.get('content-type') || 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=86400',
      'Access-Control-Allow-Origin': '*',
    }

    const contentLength = response.headers.get('content-length')
    if (contentLength) responseHeaders['Content-Length'] = contentLength

    const contentRange = response.headers.get('content-range')
    if (contentRange) responseHeaders['Content-Range'] = contentRange

    if (!stream) {
      const sanitized = title.replace(/[^a-zA-Z0-9가-힣\s\-_]/g, '').trim() || 'music'
      responseHeaders['Content-Disposition'] = `attachment; filename="${encodeURIComponent(sanitized)}.mp3"; filename*=UTF-8''${encodeURIComponent(sanitized)}.mp3`
    }

    return new NextResponse(response.body, {
      status: response.status,
      headers: responseHeaders,
    })
  } catch (err) {
    console.error('Download proxy error:', err)
    return NextResponse.json({ error: 'Proxy error' }, { status: 500 })
  }
}
