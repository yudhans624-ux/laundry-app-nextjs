import type { NextAuthConfig } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name: string
      email: string
      role: string
      phone: string
      photo: string
    }
  }
  interface User {
    role?: string
    phone?: string
    photo?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    role?: string
    phone?: string
    photo?: string
  }
}
