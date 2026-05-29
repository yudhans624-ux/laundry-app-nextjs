import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { findNearestKurir } from '@/lib/haversine'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const pesanan = await prisma.pesanan.findUnique({ where: { id } })
  if (!pesanan) return NextResponse.json({ message: 'Pesanan tidak ditemukan' }, { status: 404 })
  const kurirAktif = await prisma.user.findMany({
    where: { role: 'kurir', is_active: true, lat: { not: null }, lng: { not: null },
      kurir_tugas: { none: { status: { in: ['menunggu', 'menuju_lokasi'] } } } },
    select: { id:true, name:true, phone:true, lat:true, lng:true, fcm_token:true },
  })
  if (!kurirAktif.length) return NextResponse.json({ message: 'Tidak ada kurir tersedia' }, { status: 404 })
  const nearest = findNearestKurir(pesanan.lat, pesanan.lng, kurirAktif)
  if (!nearest) return NextResponse.json({ message: 'Kurir tidak ditemukan' }, { status: 404 })
  await prisma.$transaction([
    prisma.kurirTugas.create({ data: { pesanan_id: id, kurir_id: nearest.id, jenis: 'pickup', status: 'menunggu' } }),
    prisma.pesanan.update({ where: { id }, data: { status: 'menunggu_kurir' } }),
    prisma.statusPesananLog.create({ data: { pesanan_id: id, status: 'menunggu_kurir', keterangan: `Kurir ${nearest.name} ditugaskan otomatis (${nearest.jarak_km} km)`, dibuat_oleh: session.user.id } }),
  ])
  return NextResponse.json({ message: 'Kurir ditugaskan', kurir: { name: nearest.name, jarak_km: nearest.jarak_km, estimasi_menit: nearest.estimasi_menit } })
}
