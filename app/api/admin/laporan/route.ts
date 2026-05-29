import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const from = searchParams.get('from') || new Date(Date.now() - 30*24*60*60*1000).toISOString()
  const to = searchParams.get('to') || new Date().toISOString()
  const pesanan = await prisma.pesanan.findMany({
    where: { status: 'selesai', created_at: { gte: new Date(from), lte: new Date(to) } },
    include: { pembayaran: true, user: { select: { name:true } }, paket: { select: { name:true } } },
    orderBy: { created_at: 'asc' },
  })
  const totalPendapatan = pesanan.reduce((s,p) => s+p.total_harga, 0)
  const breakdown: Record<string,number> = {}
  pesanan.forEach(p => { const m = p.pembayaran?.metode||'unknown'; breakdown[m]=(breakdown[m]||0)+p.total_harga })
  const perHari: Record<string,number> = {}
  pesanan.forEach(p => {
    const d = new Date(p.created_at).toLocaleDateString('id-ID',{day:'2-digit',month:'short'})
    perHari[d] = (perHari[d]||0)+p.total_harga
  })
  return NextResponse.json({ totalPendapatan, totalPesanan: pesanan.length, breakdown, perHari, pesanan })
}
