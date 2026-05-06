import { SongHistory } from './constants'

// IndexedDB Database
const DB_NAME = 'ai-music-studio'  // 기존 DB명 유지 (데이터 보존)
const DB_VERSION = 2
const AUDIO_STORE = 'audio-blobs'   // 기존 store명 유지
const VIDEO_STORE = 'video-blobs'   // 기존 store명 유지

let db: IDBDatabase | null = null

// Initialize IndexedDB
async function initDB(): Promise<IDBDatabase> {
  if (db) return db

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }
    
    request.onupgradeneeded = () => {
      const database = request.result
      
      // Audio files store
      if (!database.objectStoreNames.contains(AUDIO_STORE)) {
        database.createObjectStore(AUDIO_STORE, { keyPath: 'id' })
      }
      
      // Video files store
      if (!database.objectStoreNames.contains(VIDEO_STORE)) {
        database.createObjectStore(VIDEO_STORE, { keyPath: 'id' })
      }
    }
  })
}

// Generate unique ID
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// History management (localStorage)
export function getHistory(userId?: string): SongHistory[] {
  if (typeof window === 'undefined') return []
  
  try {
    const storageKey = userId ? `songHistory_${userId}` : 'songHistory'
    let stored = localStorage.getItem(storageKey)
    
    // 기존 키에서 마이그레이션
    if (!stored) {
      const oldKeys = userId
        ? [`music-history-${userId}`, `ai-music-history`]
        : ['ai-music-history']
      for (const oldKey of oldKeys) {
        const oldData = localStorage.getItem(oldKey)
        if (oldData) {
          stored = oldData
          // 새 키로 저장
          localStorage.setItem(storageKey, oldData)
          break
        }
      }
    }
    
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export function saveToHistory(song: SongHistory, userId?: string): void {
  if (typeof window === 'undefined') return
  
  try {
    const history = getHistory(userId)
    const existingIndex = history.findIndex(s => s.id === song.id)
    
    if (existingIndex >= 0) {
      history[existingIndex] = song
    } else {
      history.unshift(song)
    }
    
    // Keep only last 50 songs
    if (history.length > 50) {
      history.splice(50)
    }
    
    const storageKey = userId ? `songHistory_${userId}` : 'songHistory'
    localStorage.setItem(storageKey, JSON.stringify(history))
  } catch (err) {
    console.error('Failed to save to history:', err)
  }
}

export function removeFromHistory(songId: string, userId?: string): void {
  if (typeof window === 'undefined') return
  
  try {
    const history = getHistory(userId)
    const filtered = history.filter(s => s.id !== songId)
    const storageKey = userId ? `songHistory_${userId}` : 'songHistory'
    localStorage.setItem(storageKey, JSON.stringify(filtered))
  } catch (err) {
    console.error('Failed to remove from history:', err)
  }
}

// Audio blob management (IndexedDB)
export async function downloadAndSaveAudio(audioUrl: string, songId: string): Promise<Blob | null> {
  try {
    const response = await fetch(audioUrl)
    if (!response.ok) throw new Error('Download failed')
    
    const blob = await response.blob()
    
    // Save to IndexedDB
    const database = await initDB()
    const transaction = database.transaction([AUDIO_STORE], 'readwrite')
    const store = transaction.objectStore(AUDIO_STORE)
    
    await new Promise<void>((resolve, reject) => {
      const request = store.put({ id: songId, blob, timestamp: Date.now() })
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
    
    return blob
  } catch (err) {
    console.error('Failed to download and save audio:', err)
    return null
  }
}

export async function getAudioBlob(songId: string): Promise<Blob | null> {
  try {
    const database = await initDB()
    const transaction = database.transaction([AUDIO_STORE], 'readonly')
    const store = transaction.objectStore(AUDIO_STORE)
    
    return new Promise((resolve) => {
      const request = store.get(songId)
      request.onsuccess = () => {
        const result = request.result
        resolve(result ? result.blob : null)
      }
      request.onerror = () => resolve(null)
    })
  } catch {
    return null
  }
}

// Video blob management (IndexedDB)
export async function saveVideoBlob(videoId: string, blob: Blob): Promise<boolean> {
  try {
    const database = await initDB()
    const transaction = database.transaction([VIDEO_STORE], 'readwrite')
    const store = transaction.objectStore(VIDEO_STORE)
    
    return new Promise((resolve) => {
      const request = store.put({ id: videoId, blob, timestamp: Date.now() })
      request.onsuccess = () => resolve(true)
      request.onerror = () => resolve(false)
    })
  } catch {
    return false
  }
}

export async function getVideoBlob(videoId: string): Promise<Blob | null> {
  try {
    const database = await initDB()
    const transaction = database.transaction([VIDEO_STORE], 'readonly')
    const store = transaction.objectStore(VIDEO_STORE)
    
    return new Promise((resolve) => {
      const request = store.get(videoId)
      request.onsuccess = () => {
        const result = request.result
        resolve(result ? result.blob : null)
      }
      request.onerror = () => resolve(null)
    })
  } catch {
    return null
  }
}