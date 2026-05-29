import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'pelanggan') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { pesanan_id, bintang, ulasan, kurir_id } = await req.json()
  const existing = await prisma.rating.findUnique({ where: { pesanan_id } })
  if (existing) return NextResponse.json({ message: 'Sudah memberi rating' }, { status: 409 })
  const pesanan = await prisma.pesanan.findUnique({ where: { id: pesanan_id } })
  if (!pesanan || pesanan.user_id !== session.user.id) return NextResponse.json({ message: 'Tidak diizinkan' }, { status: 403 })
  const rating = await prisma.rating.create({ data: { pesanan_id, user_id: session.user.id, bintang: parseInt(bintang), ulasan, kurir_id } })
  return NextResponse.json(rating, { status: 201 })
}
