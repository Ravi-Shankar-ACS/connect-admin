import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Public paths that don't require authentication
const publicPaths = [
  '/login',
  '/api/auth', // Your auth API endpoints
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Check if path is public
  const isPublicPath = publicPaths.some(path => 
    pathname === path || pathname.startsWith(`${path}/`)
  )
  
  // Get token from cookies
  let token: string | undefined = request.cookies.get('accessToken')?.value
  
  // If no token in cookies, check localStorage via header (for client-side)
  const headerToken = request.headers.get('x-access-token')
  if (!token && headerToken) {
    token = headerToken
  }
  
  // If trying to access protected route without token, redirect to login
  if (!isPublicPath && !token) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }
  
  // If already logged in and trying to access login, redirect to home
  if (pathname === '/login' && token) {
    return NextResponse.redirect(new URL('/', request.url))
  }
  
  // Add token to headers for API calls
  const response = NextResponse.next()
  if (token) {
    response.headers.set('x-access-token', token)
  }
  
  return response
}

// Configure which paths to run middleware on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}