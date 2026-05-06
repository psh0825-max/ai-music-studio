// API 요청 헬퍼 함수들

interface ApiOptions {
  timeout?: number
  retries?: number
  retryDelay?: number
}

const DEFAULT_TIMEOUT = 30000 // 30초
const DEFAULT_RETRIES = 2
const DEFAULT_RETRY_DELAY = 1000 // 1초

// 타임아웃을 지원하는 fetch wrapper
export async function fetchWithTimeout(
  url: string, 
  options: RequestInit & ApiOptions = {}
): Promise<Response> {
  const { timeout = DEFAULT_TIMEOUT, retries = DEFAULT_RETRIES, retryDelay = DEFAULT_RETRY_DELAY, ...fetchOptions } = options

  let lastError: Error | null = null

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), timeout)

      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (response.ok) {
        return response
      }

      // 서버 에러 (5xx)는 재시도, 클라이언트 에러 (4xx)는 즉시 실패
      if (response.status >= 500 && attempt < retries) {
        lastError = new Error(`Server error: ${response.status}`)
        await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)))
        continue
      }

      // 클라이언트 에러나 마지막 시도인 경우 응답 반환
      return response

    } catch (error: unknown) {
      lastError = error instanceof Error ? error : new Error('Network error')
      
      // AbortError는 타임아웃을 의미
      if (lastError.name === 'AbortError') {
        lastError = new Error('Request timeout')
      }

      // 마지막 시도가 아니면 재시도
      if (attempt < retries) {
        await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)))
        continue
      }

      throw lastError
    }
  }

  throw lastError || new Error('All retry attempts failed')
}

// JSON API 요청 헬퍼
export async function apiCall<T = unknown>(
  endpoint: string,
  options: RequestInit & ApiOptions = {}
): Promise<T> {
  const response = await fetchWithTimeout(endpoint, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  if (!response.ok) {
    let errorMessage = `API error: ${response.status}`
    try {
      const errorData = await response.json()
      errorMessage = errorData.error || errorMessage
    } catch { /* JSON 파싱 실패 시 기본 메시지 사용 */ }
    throw new Error(errorMessage)
  }

  return response.json()
}

// 파일 업로드 헬퍼
export async function uploadFile(
  endpoint: string,
  file: File,
  fieldName = 'file',
  options: ApiOptions = {}
): Promise<Response> {
  const formData = new FormData()
  formData.append(fieldName, file)

  return fetchWithTimeout(endpoint, {
    method: 'POST',
    body: formData,
    ...options,
  })
}