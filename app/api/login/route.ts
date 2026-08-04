import { NextResponse } from 'next/server'
import { ADMIN_COOKIE, getAdminCredentials } from '@/lib/auth'

export async function POST(request: Request) {
  const { username, password } = (await request.json()) as {
    username?: string
    password?: string
  }
  const credentials = getAdminCredentials()

  if (username !== credentials.username || password !== credentials.password) {
    return NextResponse.json({ ok: false, error: 'Credenciales incorrectas' }, { status: 401 })
  }

  const response = NextResponse.json({ ok: true })
  response.cookies.set(ADMIN_COOKIE, credentials.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8,
  })

  return response
}
