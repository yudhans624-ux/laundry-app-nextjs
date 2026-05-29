import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'kurir') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const tugas = await prisma.kurirTugas.findUnique({
    where: { id },
    include: {
      pesanan: {
        include: {
          user: { select: { name:true, phone:true, lat:true, lng:true } },
          paket: true, pembayaran: true,
          status_log: { orderBy: { created_at: 'desc' } },
        }
      }
    },
  })
  if (!tugas || tugas.kurir_id !== session.user.id) return NextResponse.json({ message: 'Tidak ditemukan' }, { status: 404 })
  return NextResponse.json(tugas)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'kurir') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const tugas = await prisma.kurirTugas.findUnique({ where: { id }, include: { pesanan: true } })
  if (!tugas || tugas.kurir_id !== session.user.id) return NextResponse.json({ message: 'Tidak diizinkan' }, { status: 403 })

  const formData = await req.formData()
  const action = formData.get('action') as string
  const foto = formData.get('foto') as File | null

  let foto_bukti_url: string | undefined
  if (foto) {
    const ext = foto.name.split('.').pop()
    const path = `foto-tugas/${id}-${Date.now()}.${ext}`
    const bytes = await foto.arrayBuffer()
    const { data } = await supabaseAdmin.storage.from('laundry-uploads').upload(path, Buffer.from(bytes), { contentType: foto.type, upsert: true })
    if (data) {
      const { data: urlData } = supabaseAdmin.storage.from('laundry-uploads').getPublicUrl(data.path)
      foto_bukti_url = urlData.publicUrl
    }
  }

  const pesanan_id = tugas.pesanan_id
  const updates: Record<string, any> = {}

  if (action === 'mulai') {
    updates.status = 'menuju_lokasi'
    await prisma.$transaction([
      prisma.kurirTugas.update({ where: { id }, data: { status: 'menuju_lokasi' } }),
      prisma.pesanan.update({ where: { id: pesanan_id }, data: { status: tugas.jenis === 'pickup' ? 'kurir_menuju_pickup' : 'kurir_menuju_antar' } }),
      prisma.statusPesananLog.create({ data: { pesanan_id, status: tugas.jenis === 'pickup' ? 'kurir_menuju_pickup' : 'kurir_menuju_antar', keterangan: `Kurir berangkat ${tugas.jenis}`, dibuat_oleh: session.user.id } }),
    ])
  }

  if (action === 'selesai') {
    const newPesananStatus = tugas.jenis === 'pickup' ? 'pickup_selesai' : 'delivery_selesai'
    await prisma.$transaction([
      prisma.kurirTugas.update({ where: { id }, data: { status: 'selesai', ...(foto_bukti_url && { foto_bukti_url }) } }),
      prisma.pesanan.update({ where: { id: pesanan_id }, data: { status: newPesananStatus } }),
      prisma.statusPesananLog.create({ data: { pesanan_id, status: newPesananStatus, keterangan: `${tugas.jenis} selesai oleh kurir`, dibuat_oleh: session.user.id } }),
    ])
  }

  if (action === 'tandai_lunas_cod') {
    await prisma.$transaction([
      prisma.pembayaran.update({ where: { pesanan_id }, data: { status: 'lunas', dikonfirmasi_oleh: session.user.id, tanggal_konfirmasi: new Date() } }),
      prisma.pesanan.update({ where: { id: pesanan_id }, data: { status: 'selesai' } }),
      prisma.statusPesananLog.create({ data: { pesanan_id, status: 'selesai', keterangan: 'Pembayaran COD diterima kurir', dibuat_oleh: session.user.id } }),
    ])
  }

  return NextResponse.json({ message: 'Tugas diperbarui' })
}
