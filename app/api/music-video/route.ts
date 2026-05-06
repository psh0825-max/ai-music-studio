import { NextRequest, NextResponse } from 'next/server'
import { writeFile, unlink, mkdir } from 'fs/promises'
import { execSync } from 'child_process'
import { readFileSync, existsSync } from 'fs'
import path from 'path'
import crypto from 'crypto'

export const maxDuration = 300

const PROJECT_ID = 'momoi-486213'
const LOCATION = 'asia-northeast3'
const VERTEX_BASE = `https://${LOCATION}-aiplatform.googleapis.com/v1`

// ============ GCP Auth ============
async function getAccessToken(): Promise<string> {
  const res = await fetch(
    'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
    { headers: { 'Metadata-Flavor': 'Google' } }
  )
  if (!res.ok) throw new Error('GCP metadata token fetch failed')
  const { access_token } = await res.json()
  return access_token
}

// ============ Gemini: Lyrics → Scene Descriptions ============
async function generateSceneDescriptions(
  token: string,
  lyrics: string,
  title: string,
  genre: string,
  mood: string
): Promise<{ scene: number; prompt: string; duration: number }[]> {
  const systemPrompt = `Based on these song lyrics, create 6 vivid scene descriptions for a music video.
Each scene should be a detailed visual prompt for image generation (in English).
Output ONLY a JSON array: [{"scene": 1, "prompt": "...", "duration": 25}]
Make prompts cinematic, atmospheric, matching the genre "${genre}" and mood "${mood}".
Each prompt should describe a single frame/moment, not animation.
Include lighting, colors, camera angle, and atmosphere details.
Do NOT include any text, watermarks, or logos in scene descriptions.
Do NOT include people's faces - use silhouettes, abstract figures, or scenery instead.`

  const url = `${VERTEX_BASE}/projects/${PROJECT_ID}/locations/${LOCATION}/publishers/google/models/gemini-2.5-flash:generateContent`

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [{ text: `Song title: "${title}"\nGenre: ${genre}\nMood: ${mood}\n\nLyrics:\n${lyrics}` }],
      }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
      },
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    console.error('[MV] Gemini error:', res.status, errText.slice(0, 500))
    throw new Error(`Gemini API error: ${res.status}`)
  }

  const data = await res.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) throw new Error('Gemini returned no content')

  try {
    const scenes = JSON.parse(text)
    if (!Array.isArray(scenes) || scenes.length === 0) throw new Error('Invalid scenes array')
    return scenes.slice(0, 6)
  } catch (e) {
    console.error('[MV] Scene parse error:', text.slice(0, 500))
    throw new Error('Failed to parse scene descriptions')
  }
}

// ============ Imagen 3: Generate Image ============
async function generateImage(
  token: string,
  prompt: string
): Promise<Buffer | null> {
  const url = `${VERTEX_BASE}/projects/${PROJECT_ID}/locations/${LOCATION}/publishers/google/models/imagen-3.0-generate-002:predict`

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        instances: [{ prompt: `${prompt}, cinematic photography, 16:9 aspect ratio, high quality, professional lighting, no text, no watermark` }],
        parameters: {
          sampleCount: 1,
          aspectRatio: '16:9',
          safetyFilterLevel: 'block_few',
        },
      }),
    })

    if (res.status === 429) {
      console.warn('[MV] Imagen 429 rate limited, using fallback')
      return null
    }

    if (!res.ok) {
      const errText = await res.text()
      console.error('[MV] Imagen error:', res.status, errText.slice(0, 300))
      return null
    }

    const data = await res.json()
    const b64 = data.predictions?.[0]?.bytesBase64Encoded
    if (!b64) {
      console.warn('[MV] Imagen returned no image data')
      return null
    }

    return Buffer.from(b64, 'base64')
  } catch (err) {
    console.error('[MV] Imagen fetch error:', err)
    return null
  }
}

// ============ Fallback: Generate gradient image ============
function generateGradientImage(sceneIndex: number, workDir: string): string {
  const gradients = [
    { c1: '#1a1a2e', c2: '#16213e' },
    { c1: '#0f3460', c2: '#533483' },
    { c1: '#2d1b69', c2: '#e94560' },
    { c1: '#1b1b2f', c2: '#162447' },
    { c1: '#1f4037', c2: '#99f2c8' },
    { c1: '#0c0c1d', c2: '#4a0e4e' },
  ]
  const g = gradients[sceneIndex % gradients.length]
  const outPath = path.join(workDir, `fallback_${sceneIndex}.png`)

  // Use ffmpeg to generate a gradient image
  execSync(
    `ffmpeg -y -f lavfi -i "color=c=${g.c1.replace('#', '0x')}:s=1920x1080:d=1,format=rgb24" -frames:v 1 "${outPath}"`,
    { timeout: 10000 }
  )
  return outPath
}

// ============ Download MP3 ============
async function downloadAudio(audioUrl: string, workDir: string): Promise<string> {
  const audioPath = path.join(workDir, 'audio.mp3')
  const res = await fetch(audioUrl)
  if (!res.ok) throw new Error(`Failed to download audio: ${res.status}`)
  const buffer = Buffer.from(await res.arrayBuffer())
  await writeFile(audioPath, buffer)
  return audioPath
}

// ============ Get audio duration ============
function getAudioDuration(audioPath: string): number {
  try {
    const output = execSync(
      `ffprobe -v error -show_entries format=duration -of csv=p=0 "${audioPath}"`,
      { timeout: 10000, encoding: 'utf-8' }
    )
    return parseFloat(output.trim()) || 180
  } catch {
    return 180
  }
}

// ============ FFmpeg: Combine images + audio → MP4 ============
async function createVideo(
  imagePaths: string[],
  audioPath: string,
  workDir: string
): Promise<string> {
  const outputPath = path.join(workDir, 'output.mp4')
  const audioDuration = getAudioDuration(audioPath)
  const sceneDuration = Math.max(5, Math.floor(audioDuration / imagePaths.length))

  // Create concat file with Ken Burns zoom effect
  // We'll use a complex filter approach for Ken Burns
  const filterParts: string[] = []
  const inputs: string[] = []

  for (let i = 0; i < imagePaths.length; i++) {
    inputs.push(`-loop 1 -t ${sceneDuration} -i "${imagePaths[i]}"`)

    // Ken Burns: alternate between zoom-in and zoom-out with pan
    const zoomDir = i % 2 === 0 ? 'in' : 'out'
    if (zoomDir === 'in') {
      // Zoom in slowly: start at 1.0, end at 1.15
      filterParts.push(
        `[${i}:v]scale=8000:-1,zoompan=z='min(zoom+0.0005,1.15)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${sceneDuration * 25}:s=1920x1080:fps=25[v${i}]`
      )
    } else {
      // Zoom out: start at 1.15, end at 1.0
      filterParts.push(
        `[${i}:v]scale=8000:-1,zoompan=z='if(eq(on,1),1.15,max(zoom-0.0005,1.0))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${sceneDuration * 25}:s=1920x1080:fps=25[v${i}]`
      )
    }
  }

  // Concatenate all video streams
  const concatInputs = imagePaths.map((_, i) => `[v${i}]`).join('')
  const filterComplex = [
    ...filterParts,
    `${concatInputs}concat=n=${imagePaths.length}:v=1:a=0[outv]`,
  ].join(';')

  const cmd = [
    'ffmpeg -y',
    ...inputs,
    `-i "${audioPath}"`,
    `-filter_complex "${filterComplex}"`,
    '-map "[outv]"',
    `-map ${imagePaths.length}:a`,
    '-c:v libx264 -preset fast -crf 23',
    '-c:a aac -b:a 192k',
    '-shortest',
    '-pix_fmt yuv420p',
    '-movflags +faststart',
    `"${outputPath}"`,
  ].join(' ')

  console.log('[MV] FFmpeg command length:', cmd.length)
  execSync(cmd, { timeout: 240000 }) // 4min timeout for ffmpeg

  return outputPath
}

// ============ Cleanup ============
async function cleanup(workDir: string) {
  try {
    const { rm } = await import('fs/promises')
    await rm(workDir, { recursive: true, force: true })
  } catch { /* ignore cleanup errors */ }
}

// ============ Main Handler ============
export async function POST(req: NextRequest) {
  const workDir = path.join('/tmp', `mv-${crypto.randomUUID()}`)

  try {
    const { lyrics, title, genre, mood, audioUrl } = await req.json()

    if (!lyrics) {
      return NextResponse.json(
        { error: '가사가 필요합니다' },
        { status: 400 }
      )
    }
    if (!audioUrl) {
      return NextResponse.json(
        { error: '오디오 URL이 필요합니다. 곡을 다시 생성해주세요.' },
        { status: 400 }
      )
    }

    console.log('[MV] Starting pipeline for:', title)

    // Create work directory
    await mkdir(workDir, { recursive: true })

    // Step 1: Get GCP token
    console.log('[MV] Step 1: Getting GCP token...')
    const token = await getAccessToken()

    // Step 2: Generate scene descriptions with Gemini
    console.log('[MV] Step 2: Generating scene descriptions...')
    let scenes: { scene: number; prompt: string; duration: number }[]
    try {
      scenes = await generateSceneDescriptions(token, lyrics, title || '무제', genre || 'Pop', mood || 'Upbeat')
    } catch (err) {
      console.error('[MV] Scene generation failed, using defaults:', err)
      scenes = [
        { scene: 1, prompt: 'Wide establishing shot of a cinematic cityscape at golden hour, warm light streaming between buildings, silhouette of a lone figure on a rooftop', duration: 25 },
        { scene: 2, prompt: 'Close-up of rain drops on a window pane, blurred city lights in background, moody blue tones, cinematic depth of field', duration: 25 },
        { scene: 3, prompt: 'Abstract flowing light trails in deep blue and purple, ethereal atmosphere, particle effects, cinematic wide shot', duration: 25 },
        { scene: 4, prompt: 'Silhouette walking down an empty road at sunset, dramatic sky with orange and pink clouds, cinematic composition', duration: 25 },
        { scene: 5, prompt: 'Aerial view of ocean waves at twilight, moonlight reflecting on water, serene and peaceful atmosphere', duration: 25 },
        { scene: 6, prompt: 'Night sky full of stars, aurora borealis, wide landscape shot, inspiring and emotional atmosphere', duration: 25 },
      ]
    }

    // Step 3: Generate images with Imagen 3
    console.log('[MV] Step 3: Generating images...')
    const imagePaths: string[] = []

    for (let i = 0; i < scenes.length; i++) {
      console.log(`[MV]   Scene ${i + 1}/${scenes.length}: ${scenes[i].prompt.slice(0, 60)}...`)

      const imageBuffer = await generateImage(token, scenes[i].prompt)

      if (imageBuffer) {
        const imgPath = path.join(workDir, `scene_${i}.png`)
        await writeFile(imgPath, imageBuffer)
        imagePaths.push(imgPath)
        console.log(`[MV]   Scene ${i + 1} ✅ (Imagen 3)`)
      } else {
        // Fallback: gradient image
        const fallbackPath = generateGradientImage(i, workDir)
        imagePaths.push(fallbackPath)
        console.log(`[MV]   Scene ${i + 1} ⚠️ (fallback gradient)`)
      }

      // Small delay between Imagen calls to avoid rate limiting
      if (i < scenes.length - 1) {
        await new Promise(r => setTimeout(r, 1000))
      }
    }

    // Step 4: Download audio
    console.log('[MV] Step 4: Downloading audio...')
    const audioPath = await downloadAudio(audioUrl, workDir)

    // Step 5: Create video with FFmpeg
    console.log('[MV] Step 5: Creating video with FFmpeg...')
    const videoPath = await createVideo(imagePaths, audioPath, workDir)

    // Step 6: Read and stream the video
    console.log('[MV] Step 6: Streaming response...')
    const videoBuffer = readFileSync(videoPath)

    // Cleanup in background
    cleanup(workDir)

    return new Response(videoBuffer, {
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Length': videoBuffer.length.toString(),
        'Content-Disposition': `inline; filename="${encodeURIComponent(title || 'music-video')}.mp4"`,
        'Cache-Control': 'no-cache',
      },
    })
  } catch (err) {
    console.error('[MV] Pipeline error:', err)
    cleanup(workDir)
    const msg = err instanceof Error ? err.message : '뮤직비디오 생성 실패'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
