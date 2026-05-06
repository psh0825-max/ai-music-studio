type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  data?: Record<string, unknown>
  user?: string
  sessionId?: string
  url?: string
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development'
  private sessionId = this.generateSessionId()

  private generateSessionId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  private createLogEntry(level: LogLevel, message: string, data?: Record<string, unknown>): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      sessionId: this.sessionId,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
    }
  }

  private sendLog(entry: LogEntry): void {
    // 개발 환경에서는 콘솔에 출력
    if (this.isDevelopment) {
      const style = this.getConsoleStyle(entry.level)
      console.log(`%c[${entry.level.toUpperCase()}] ${entry.message}`, style, entry.data || '')
    }

    // 프로덕션에서는 외부 로깅 서비스로 전송 가능
    // 예: Sentry, LogRocket, DataDog 등
    if (!this.isDevelopment) {
      // 중요한 에러만 로컬스토리지에 임시 저장
      if (entry.level === 'error') {
        this.saveErrorToLocal(entry)
      }
    }
  }

  private getConsoleStyle(level: LogLevel): string {
    switch (level) {
      case 'debug': return 'color: #6b7280; background: #f9fafb; padding: 2px 4px; border-radius: 3px;'
      case 'info': return 'color: #1d4ed8; background: #dbeafe; padding: 2px 4px; border-radius: 3px;'
      case 'warn': return 'color: #d97706; background: #fef3c7; padding: 2px 4px; border-radius: 3px;'
      case 'error': return 'color: #dc2626; background: #fee2e2; padding: 2px 4px; border-radius: 3px;'
    }
  }

  private saveErrorToLocal(entry: LogEntry): void {
    try {
      const errors = this.getStoredErrors()
      errors.unshift(entry)
      // 최대 20개 에러만 보관
      if (errors.length > 20) {
        errors.splice(20)
      }
      localStorage.setItem('songbit-errors', JSON.stringify(errors))
    } catch { /* localStorage 실패 시 무시 */ }
  }

  private getStoredErrors(): LogEntry[] {
    try {
      const stored = localStorage.getItem('songbit-errors')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  // Public methods
  debug(message: string, data?: Record<string, unknown>): void {
    const entry = this.createLogEntry('debug', message, data)
    this.sendLog(entry)
  }

  info(message: string, data?: Record<string, unknown>): void {
    const entry = this.createLogEntry('info', message, data)
    this.sendLog(entry)
  }

  warn(message: string, data?: Record<string, unknown>): void {
    const entry = this.createLogEntry('warn', message, data)
    this.sendLog(entry)
  }

  error(message: string, error?: Error, data?: Record<string, unknown>): void {
    const entry = this.createLogEntry('error', message, {
      ...data,
      errorMessage: error?.message,
      errorStack: error?.stack,
    })
    this.sendLog(entry)
  }

  // 사용자 액션 추적
  trackUserAction(action: string, data?: Record<string, unknown>): void {
    this.info(`User action: ${action}`, { action, ...data })
  }

  // API 요청 추적
  trackApiCall(endpoint: string, method: string, data?: Record<string, unknown>): void {
    this.info(`API call: ${method} ${endpoint}`, { endpoint, method, ...data })
  }

  // 성능 추적
  trackPerformance(action: string, duration: number, data?: Record<string, unknown>): void {
    this.info(`Performance: ${action}`, { action, duration, ...data })
  }

  // 에러 리포트 가져오기 (관리자용)
  getErrorReports(): LogEntry[] {
    return this.getStoredErrors()
  }

  // 에러 리포트 삭제
  clearErrorReports(): void {
    localStorage.removeItem('songbit-errors')
  }
}

// 싱글톤 인스턴스 export
export const logger = new Logger()

// 편의 함수들
export const logUserAction = (action: string, data?: Record<string, unknown>) => logger.trackUserAction(action, data)
export const logApiCall = (endpoint: string, method: string, data?: Record<string, unknown>) => logger.trackApiCall(endpoint, method, data)
export const logError = (message: string, error?: Error, data?: Record<string, unknown>) => logger.error(message, error, data)
export const logPerformance = (action: string, duration: number, data?: Record<string, unknown>) => logger.trackPerformance(action, duration, data)