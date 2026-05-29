import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from '@/auth'

export default auth((req) => {
  const { pathname } = req.nextUrl
  const session = req.auth
  const role = session?.user?.role

  // Public routes
  const publicRoutes = ['/login', '/register']
  if (publicRoutes.includes(pathname)) {
    // Jika sudah login, redirect sesuai role
    if (session) {
      if (role === 'admin') return NextResponse.redirect(new URL('/admin/dashboard', req.url))
      if (role === 'pelanggan') return NextResponse.redirect(new URL('/pelanggan/home', req.url))
      if (role === 'kurir') return NextResponse.redirect(new URL('/kurir/home', req.url))
    }
    return NextResponse.next()
  }

  // Protected routes — wajib login
  if (!session) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // Role-based access control
  if (pathname.startsWith('/admin') && role !== 'admin') {
    return NextResponse.redirect(new URL('/login', req.url))
  }
  if (pathname.startsWith('/pelanggan') && role !== 'pelanggan') {
    return NextResponse.redirect(new URL('/login', req.url))
  }
  if (pathname.startsWith('/kurir') && role !== 'kurir') {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/login',
    '/register',
    '/admin/:path*',
    '/pelanggan/:path*',
    '/kurir/:path*',
  ],
}
