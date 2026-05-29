import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const search = searchParams.get('search')
  const metode = searchParams.get('metode')
  const pesanan = await prisma.pesanan.findMany({
    where: {
      ...(status && status !== 'semua' ? { status: status as any } : {}),
      ...(search ? { OR: [
        { user: { name: { contains: search, mode: 'insensitive' } } },
        { kode_pesanan: { contains: search, mode: 'insensitive' } },
      ] } : {}),
      ...(metode ? { pembayaran: { metode: metode as any } } : {}),
    },
    orderBy: { created_at: 'asc' },
    include: {
      user: { select: { id:true, name:true, email:true, phone:true } },
      paket: { select: { name:true, price_per_kg:true } },
      pembayaran: true,
      kurir_tugas: { include: { kurir: { select: { id:true, name:true, phone:true } } }, orderBy: { created_at: 'desc' } },
      status_log: { orderBy: { created_at: 'desc' }, take: 5 },
    },
  })
  return NextResponse.json(pesanan)
}

export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { action, pesanan_id, status, berat_aktual, kurir_id } = await req.json()

  if (action === 'konfirmasi') {
    await prisma.$transaction([
      prisma.pesanan.update({ where: { id: pesanan_id }, data: { status: 'dikonfirmasi' } }),
      prisma.statusPesananLog.create({ data: { pesanan_id, status: 'dikonfirmasi', keterangan: 'Dikonfirmasi oleh admin', dibuat_oleh: session.user.id } }),
    ])
    return NextResponse.json({ message: 'Pesanan dikonfirmasi' })
  }
  if (action === 'konfirmasi_transfer') {
    await prisma.$transaction([
      prisma.pembayaran.update({ where: { pesanan_id }, data: { status: 'lunas', dikonfirmasi_oleh: session.user.id, tanggal_konfirmasi: new Date() } }),
      prisma.pesanan.update({ where: { id: pesanan_id }, data: { status: 'dikonfirmasi' } }),
      prisma.statusPesananLog.create({ data: { pesanan_id, status: 'dikonfirmasi', keterangan: 'Transfer dikonfirmasi admin', dibuat_oleh: session.user.id } }),
    ])
    return NextResponse.json({ message: 'Transfer dikonfirmasi' })
  }
  if (action === 'tolak_transfer') {
    await prisma.pembayaran.update({ where: { pesanan_id }, data: { status: 'ditolak' } })
    return NextResponse.json({ message: 'Transfer ditolak' })
  }
  if (action === 'tandai_lunas') {
    await prisma.$transaction([
      prisma.pembayaran.update({ where: { pesanan_id }, data: { status: 'lunas', dikonfirmasi_oleh: session.user.id, tanggal_konfirmasi: new Date() } }),
      prisma.pesanan.update({ where: { id: pesanan_id }, data: { status: 'dikonfirmasi' } }),
      prisma.statusPesananLog.create({ data: { pesanan_id, status: 'dikonfirmasi', keterangan: 'Ditandai lunas admin', dibuat_oleh: session.user.id } }),
    ])
    return NextResponse.json({ message: 'Pesanan ditandai lunas' })
  }
  if (action === 'tugaskan_kurir' && kurir_id) {
    await prisma.$transaction([
      prisma.kurirTugas.create({ data: { pesanan_id, kurir_id, jenis: 'pickup', status: 'menunggu' } }),
      prisma.pesanan.update({ where: { id: pesanan_id }, data: { status: 'menunggu_kurir' } }),
      prisma.statusPesananLog.create({ data: { pesanan_id, status: 'menunggu_kurir', keterangan: 'Kurir ditugaskan manual', dibuat_oleh: session.user.id } }),
    ])
    return NextResponse.json({ message: 'Kurir ditugaskan' })
  }
  if (action === 'update_status') {
    await prisma.$transaction([
      prisma.pesanan.update({ where: { id: pesanan_id }, data: { status, ...(berat_aktual ? { berat_aktual: parseFloat(berat_aktual) } : {}) } }),
      prisma.statusPesananLog.create({ data: { pesanan_id, status, keterangan: 'Status diupdate admin', dibuat_oleh: session.user.id } }),
    ])
    return NextResponse.json({ message: 'Status diupdate' })
  }
  if (action === 'batal') {
    await prisma.$transaction([
      prisma.pesanan.update({ where: { id: pesanan_id }, data: { status: 'dibatalkan' } }),
      prisma.statusPesananLog.create({ data: { pesanan_id, status: 'dibatalkan', keterangan: 'Dibatalkan oleh admin', dibuat_oleh: session.user.id } }),
    ])
    return NextResponse.json({ message: 'Pesanan dibatalkan' })
  }
  return NextResponse.json({ message: 'Action tidak dikenal' }, { status: 400 })
}
