import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const pesanan = await prisma.pesanan.findUnique({
    where: { id },
    include: {
      paket: true,
      pembayaran: true,
      user: { select: { name:true, phone:true } },
      kurir_tugas: { include: { kurir: { select: { name:true, phone:true, lat:true, lng:true } } }, orderBy: { created_at: 'asc' } },
      status_log: { orderBy: { created_at: 'asc' } },
      rating: true,
    },
  })
  if (!pesanan) return NextResponse.json({ message: 'Pesanan tidak ditemukan' }, { status: 404 })
  return NextResponse.json(pesanan)
}
