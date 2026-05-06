import { NextRequest, NextResponse } from 'next/server'
import { Storage } from '@google-cloud/storage'

const storage = new Storage()
const BUCKET = process.env.GCS_BUCKET_NAME || 'songbit-audio'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const file = storage.bucket(BUCKET).file(`shares/${id}.json`)
    const [exists] = await file.exists()
    
    if (!exists) {
      return NextResponse.json(null, { status: 404 })
    }

    const [content] = await file.download()
    const data = JSON.parse(content.toString())
    return NextResponse.json(data)
  } catch (err) {
    console.error('Share fetch error:', err)
    return NextResponse.json(null, { status: 500 })
  }
}
