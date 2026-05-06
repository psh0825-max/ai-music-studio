'use client'
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { GoogleOAuthProvider, GoogleLogin, type CredentialResponse } from '@react-oauth/google'

export interface AuthUser {
  id: string
  name: string
  email: string
  picture: string
}

interface AuthContextType {
  user: AuthUser | null
  isLoading: boolean
  isPro: boolean
  login: (credentialResponse: CredentialResponse) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isPro: false,
  login: () => {},
  logout: () => {},
})

export const useAuth = () => useContext(AuthContext)

function decodeJwtPayload(token: string): Record<string, unknown> {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch {
    return {}
  }
}

const AUTH_STORAGE_KEY = 'ai-music-auth-user'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY)
      if (saved) {
        setUser(JSON.parse(saved))
      }
    } catch { /* ignore */ }
    setIsLoading(false)
  }, [])

  const login = useCallback((credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) return
    const payload = decodeJwtPayload(credentialResponse.credential)
    const authUser: AuthUser = {
      id: (payload.sub as string) || '',
      name: (payload.name as string) || '',
      email: (payload.email as string) || '',
      picture: (payload.picture as string) || '',
    }
    setUser(authUser)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser))
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }, [])

  const PRO_EMAILS = ['psh0825@gmail.com', 'jaypark0825@gmail.com']
  const isPro = user ? PRO_EMAILS.includes(user.email) : false

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '1047636559780-8nu98qm7paaevqirngdqgt0cngba60d5.apps.googleusercontent.com'

  // If no client ID configured, render without Google provider
  if (!clientId) {
    return (
      <AuthContext.Provider value={{ user, isLoading, isPro, login, logout }}>
        {children}
      </AuthContext.Provider>
    )
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <AuthContext.Provider value={{ user, isLoading, isPro, login, logout }}>
        {children}
      </AuthContext.Provider>
    </GoogleOAuthProvider>
  )
}

export { GoogleLogin }
