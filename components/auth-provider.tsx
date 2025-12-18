"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface User {
  id: string
  email: string
  full_name: string
  role: string
}

interface Tokens {
  accessToken: string
  refreshToken: string
  accessExpiresAt: string
  refreshExpiresAt: string
}

interface AuthContextType {
  user: User | null
  tokens: Tokens | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>
  logout: () => Promise<void>
  refreshToken: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [tokens, setTokens] = useState<Tokens | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  // Check for existing session on mount
  useEffect(() => {
    checkExistingSession()
  }, [])

  // Set up token refresh interval
  useEffect(() => {
    if (!tokens) return

    const refreshInterval = setInterval(() => {
      refreshToken()
    }, 55 * 60 * 1000) // Refresh 5 minutes before expiry (55 minutes)

    return () => clearInterval(refreshInterval)
  }, [tokens])

  const checkExistingSession = async () => {
    try {
      const storedUser = localStorage.getItem("user")
      const storedTokens = localStorage.getItem("tokens")

      if (storedUser && storedTokens) {
        const parsedUser = JSON.parse(storedUser)
        const parsedTokens = JSON.parse(storedTokens)

        // Verify token is still valid
        const isValid = await verifyToken(parsedTokens.accessToken)
        if (isValid) {
          setUser(parsedUser)
          setTokens(parsedTokens)
        } else {
          // Try to refresh
          await refreshToken()
        }
      }
    } catch (error) {
      console.error("Session check failed:", error)
      clearAuth()
    } finally {
      setIsLoading(false)
    }
  }

  const verifyToken = async (token: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      return response.ok
    } catch {
      return false
    }
  }

  const login = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          rememberMe: true,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Login failed")
      }

      const data = await response.json()

      if (data.success) {
        setUser(data.data.user)
        setTokens(data.data.tokens)

        // Store in localStorage
        localStorage.setItem("user", JSON.stringify(data.data.user))
        localStorage.setItem("tokens", JSON.stringify(data.data.tokens))

        // Store tokens in httpOnly cookies (more secure) - optional
        document.cookie = `accessToken=${data.data.tokens.accessToken}; path=/; max-age=${24 * 60 * 60}; SameSite=Strict`
        document.cookie = `refreshToken=${data.data.tokens.refreshToken}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=Strict`
        
        return { success: true }
      }
      
      return { success: false, message: "Login failed" }
    } catch (error: any) {
      console.error("Login error:", error)
      return { success: false, message: error.message || "Login failed" }
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    setIsLoading(true)
    try {
      if (tokens?.refreshToken) {
        await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",  // Added quotes here
          },
          body: JSON.stringify({
            refreshToken: tokens.refreshToken,
          }),
        })
      }
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      clearAuth()
      setIsLoading(false)
      router.push("/login")
    }
  }

  const refreshToken = async () => {
    if (!tokens?.refreshToken) {
      clearAuth()
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refreshToken: tokens.refreshToken,
        }),
      })

      if (!response.ok) {
        throw new Error("Token refresh failed")
      }

      const data = await response.json()

      if (data.success) {
        const newTokens = {
          ...tokens,
          accessToken: data.data.accessToken,
          accessExpiresAt: data.data.expiresAt,
        }

        setTokens(newTokens)
        localStorage.setItem("tokens", JSON.stringify(newTokens))

        // Update cookie
        document.cookie = `accessToken=${data.data.accessToken}; path=/; max-age=${24 * 60 * 60}; SameSite=Strict`
      }
    } catch (error) {
      console.error("Token refresh error:", error)
      clearAuth()
    }
  }

  const clearAuth = () => {
    setUser(null)
    setTokens(null)
    localStorage.removeItem("user")
    localStorage.removeItem("tokens")
    document.cookie = "accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    document.cookie = "refreshToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}