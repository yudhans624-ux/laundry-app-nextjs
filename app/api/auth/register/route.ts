import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, phone } = await req.json()
    if (!name || !email || !password) {
      return NextResponse.json({ message: 'Semua field wajib diisi' }, { status: 400 })
    }
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ message: 'Email sudah digunakan' }, { status: 409 })
    }
    const hash = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: { name, email, password: hash, phone, role: 'pelanggan' },
    })
    return NextResponse.json({ message: 'Registrasi berhasil', id: user.id }, { status: 201 })
  } catch {
    return NextResponse.json({ message: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
