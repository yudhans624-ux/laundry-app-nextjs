import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'kurir') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const tugas = await prisma.kurirTugas.findMany({
    where: { kurir_id: session.user.id },
    orderBy: { created_at: 'desc' },
    include: {
      pesanan: {
        include: {
          user: { select: { name:true, phone:true } },
          paket: { select: { name:true } },
          pembayaran: true,
        }
      }
    },
  })
  return NextResponse.json(tugas)
}
