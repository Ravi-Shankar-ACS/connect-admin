const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"

// Define proper headers type
type CustomHeaders = HeadersInit & {
  Authorization?: string;
  'Content-Type'?: string;
};

class API {
  private static instance: API
  private accessToken: string | null = null

  private constructor() {
    // Initialize with token from localStorage
    if (typeof window !== "undefined") {
      const tokens = localStorage.getItem("tokens")
      if (tokens) {
        this.accessToken = JSON.parse(tokens).accessToken
      }
    }
  }

  static getInstance(): API {
    if (!API.instance) {
      API.instance = new API()
    }
    return API.instance
  }

  setAccessToken(token: string) {
    this.accessToken = token
  }

  clearAccessToken() {
    this.accessToken = null
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`
    
    const headers: CustomHeaders = {
      "Content-Type": "application/json",
      ...options.headers,
    } as CustomHeaders

    // Add auth token if available
    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`
    }

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: "include", // Include cookies if using httpOnly
    })

    // Handle token expiration
    if (response.status === 401) {
      // Try to refresh token
      const tokens = localStorage.getItem("tokens")
      if (tokens) {
        const refreshToken = JSON.parse(tokens).refreshToken
        try {
          const refreshResponse = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken }),
            credentials: "include",
          })

          if (refreshResponse.ok) {
            const data = await refreshResponse.json()
            this.accessToken = data.data.accessToken
            
            // Update localStorage
            const currentTokens = JSON.parse(tokens)
            currentTokens.accessToken = data.data.accessToken
            currentTokens.accessExpiresAt = data.data.expiresAt
            localStorage.setItem("tokens", JSON.stringify(currentTokens))
            
            // Retry original request with new token
            headers.Authorization = `Bearer ${this.accessToken}`
            const retryResponse = await fetch(url, {
              ...options,
              headers,
              credentials: "include",
            })
            
            if (!retryResponse.ok) {
              throw new Error(`API error: ${retryResponse.status}`)
            }
            
            return await retryResponse.json()
          }
        } catch (refreshError) {
          console.error("Token refresh failed:", refreshError)
        }
      }
      
      // If refresh fails, clear auth
      this.clearAccessToken()
      localStorage.removeItem("tokens")
      localStorage.removeItem("user")
      window.location.href = "/login"
      throw new Error("Authentication required")
    }

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`API error: ${response.status} - ${errorText}`)
    }

    return await response.json()
  }

  // Convenience methods
  get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "GET" })
  }

  post<T>(endpoint: string, data?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  put<T>(endpoint: string, data?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" })
  }
}

export const api = API.getInstance()