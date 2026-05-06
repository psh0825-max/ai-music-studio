import { Storage } from '@google-cloud/storage'

const storage = new Storage({
  projectId: process.env.GCP_PROJECT_ID || 'momoi-486213',
})

const BUCKET_NAME = process.env.GCS_BUCKET_NAME || 'songbit-audio'

/**
 * Upload MP3 file to Google Cloud Storage and return permanent URL
 */
export async function uploadAudioToGCS(
  audioUrl: string,
  fileName: string
): Promise<string> {
  try {
    // Download the audio file from Suno
    const response = await fetch(audioUrl)
    if (!response.ok) {
      throw new Error(`Failed to download audio: ${response.statusText}`)
    }

    const audioBuffer = Buffer.from(await response.arrayBuffer())
    
    // Get or create bucket
    const bucket = storage.bucket(BUCKET_NAME)
    
    // Check if bucket exists, create if not
    const [bucketExists] = await bucket.exists()
    if (!bucketExists) {
      await storage.createBucket(BUCKET_NAME, {
        location: 'asia-northeast3',
        storageClass: 'STANDARD',
      })
      console.log(`Bucket ${BUCKET_NAME} created.`)
    }

    // Upload file
    const file = bucket.file(`audio/${fileName}.mp3`)
    
    await file.save(audioBuffer, {
      metadata: {
        contentType: 'audio/mpeg',
        cacheControl: 'public, max-age=31536000', // 1 year cache
      },
    })

    // Bucket has uniform bucket-level access with allUsers read — no per-file ACL needed

    // Return public URL
    const publicUrl = `https://storage.googleapis.com/${BUCKET_NAME}/audio/${fileName}.mp3`
    
    console.log(`Audio uploaded to GCS: ${publicUrl}`)
    return publicUrl
  } catch (error) {
    console.error('Error uploading audio to GCS:', error)
    throw error
  }
}

/**
 * Generate a unique filename for the audio file
 */
export function generateAudioFileName(taskId: string, title?: string): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
  const sanitizedTitle = title 
    ? title.replace(/[^a-zA-Z0-9가-힣\s]/g, '').replace(/\s+/g, '_').substring(0, 30)
    : 'untitled'
  
  return `${timestamp}_${taskId}_${sanitizedTitle}`
}