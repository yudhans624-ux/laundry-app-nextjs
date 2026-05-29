import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })

  const today = new Date(); today.setHours(0,0,0,0)
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1)

  const [totalHariIni, selesaiHariIni, pendingKonfirmasi, buktiPending, pesananTerbaru, totalKurir] = await Promise.all([
    prisma.pesanan.count({ where: { created_at: { gte: today, lt: tomorrow } } }),
    prisma.pesanan.count({ where: { status: 'selesai', updated_at: { gte: today } } }),
    prisma.pesanan.count({ where: { status: 'menunggu_konfirmasi' } }),
    prisma.pembayaran.count({ where: { status: 'menunggu_konfirmasi' } }),
    prisma.pesanan.findMany({
      take: 6, orderBy: { created_at: 'desc' },
      include: { user: { select: { name: true } }, paket: { select: { name: true } }, pembayaran: true },
    }),
    prisma.user.count({ where: { role: 'kurir', is_active: true } }),
  ])

  const pendapatanHariIni = await prisma.pesanan.aggregate({
    where: { status: 'selesai', updated_at: { gte: today } },
    _sum: { total_harga: true },
  })

  const grafik = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate()-i); d.setHours(0,0,0,0)
    const n = new Date(d); n.setDate(n.getDate()+1)
    const ps = await prisma.pesanan.findMany({ where: { created_at: { gte: d, lt: n }, status: 'selesai' } })
    grafik.push({
      tanggal: d.toLocaleDateString('id-ID', { day:'2-digit', month:'short' }),
      pendapatan: ps.reduce((s,p) => s+p.total_harga, 0),
      jumlah: ps.length,
    })
  }

  return NextResponse.json({
    totalHariIni, selesaiHariIni, pendingKonfirmasi, buktiPending,
    pendapatanHariIni: pendapatanHariIni._sum.total_harga || 0,
    totalKurir, pesananTerbaru, grafik,
  })
}
