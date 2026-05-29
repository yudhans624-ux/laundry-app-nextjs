import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { generateKodePesanan } from '@/lib/fifo'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const userId = session.user.id
  const pesanan = await prisma.pesanan.findMany({
    where: { user_id: userId },
    orderBy: { created_at: 'desc' },
    include: {
      paket: { select: { name:true, price_per_kg:true } },
      pembayaran: true,
      kurir_tugas: { include: { kurir: { select: { name:true, phone:true } } }, orderBy: { created_at: 'desc' }, take: 1 },
      status_log: { orderBy: { created_at: 'desc' }, take: 1 },
    },
  })
  return NextResponse.json(pesanan)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'pelanggan') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { paket_id, estimasi_berat, alamat_pickup, lat, lng, tanggal_pickup, jam_pickup, catatan, metode_pembayaran } = await req.json()

  const paket = await prisma.paketLayanan.findUnique({ where: { id: paket_id } })
  if (!paket) return NextResponse.json({ message: 'Paket tidak ditemukan' }, { status: 404 })

  const total_harga = paket.price_per_kg * parseFloat(estimasi_berat)
  const kode = generateKodePesanan()
  const qr_code = JSON.stringify({ kode, user_id: session.user.id, paket: paket.name, total: total_harga })

  const pesanan = await prisma.pesanan.create({
    data: {
      kode_pesanan: kode, user_id: session.user.id, paket_id,
      estimasi_berat: parseFloat(estimasi_berat), total_harga, alamat_pickup,
      lat: parseFloat(lat), lng: parseFloat(lng),
      tanggal_pickup: new Date(tanggal_pickup), jam_pickup, catatan, qr_code,
      pembayaran: { create: { metode: metode_pembayaran, status: metode_pembayaran === 'transfer' ? 'menunggu_konfirmasi' : 'menunggu' } },
      status_log: { create: { status: 'menunggu_konfirmasi', keterangan: 'Pesanan dibuat pelanggan', dibuat_oleh: session.user.id } },
    },
    include: { paket: true, pembayaran: true },
  })
  return NextResponse.json(pesanan, { status: 201 })
}
