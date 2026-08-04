import { NextResponse, type NextRequest } from 'next/server'
import { ADMIN_COOKIE, getAdminCredentials } from '@/lib/auth'

export function proxy(request: NextRequest) {
  const session = request.cookies.get(ADMIN_COOKIE)?.value
  const { token } = getAdminCredentials()

  if (session === token) {
    return NextResponse.next()
  }

  const loginUrl = new URL('/login', request.url)
  loginUrl.searchParams.set('next', request.nextUrl.pathname)

  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/admin/:path*'],
}
