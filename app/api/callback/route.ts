import { NextRequest, NextResponse } from 'next/server'

// Suno API callback - just acknowledge
export async function POST(req: NextRequest) {
  const data = await req.json()
  console.log('Suno callback:', JSON.stringify(data).slice(0, 500))
  return NextResponse.json({ ok: true })
}
