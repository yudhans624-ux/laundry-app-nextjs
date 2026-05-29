import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const kurir = await prisma.user.findMany({
    where: { role: 'kurir' },
    select: { id:true, name:true, email:true, phone:true, photo:true, is_active:true, lat:true, lng:true, created_at:true,
      kurir_tugas: { select: { id:true, status:true, jenis:true, created_at:true }, orderBy: { created_at: 'desc' }, take: 3 } },
    orderBy: { created_at: 'desc' },
  })
  return NextResponse.json(kurir)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { name, email, password, phone } = await req.json()
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return NextResponse.json({ message: 'Email sudah digunakan' }, { status: 409 })
  const hash = await bcrypt.hash(password || 'kurir123', 12)
  const kurir = await prisma.user.create({ data: { name, email, password: hash, phone, role: 'kurir' } })
  return NextResponse.json({ message: 'Kurir berhasil ditambahkan', id: kurir.id }, { status: 201 })
}

export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id, is_active, name, phone } = await req.json()
  await prisma.user.update({ where: { id }, data: { ...(name && {name}), ...(phone && {phone}), ...(is_active !== undefined && {is_active}) } })
  return NextResponse.json({ message: 'Data kurir diperbarui' })
}

export async function DELETE(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')!
  await prisma.user.update({ where: { id }, data: { is_active: false } })
  return NextResponse.json({ message: 'Kurir dinonaktifkan' })
}
