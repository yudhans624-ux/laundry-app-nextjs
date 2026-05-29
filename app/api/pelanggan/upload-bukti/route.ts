import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const formData = await req.formData()
  const file = formData.get('file') as File
  const pesanan_id = formData.get('pesanan_id') as string
  if (!file || !pesanan_id) return NextResponse.json({ message: 'File dan pesanan_id wajib' }, { status: 400 })
  const ext = file.name.split('.').pop()
  const path = `bukti-transfer/${pesanan_id}-${Date.now()}.${ext}`
  const bytes = await file.arrayBuffer()
  const { data, error } = await supabaseAdmin.storage.from('laundry-uploads').upload(path, Buffer.from(bytes), { contentType: file.type, upsert: true })
  if (error) return NextResponse.json({ message: 'Gagal upload: ' + error.message }, { status: 500 })
  const { data: urlData } = supabaseAdmin.storage.from('laundry-uploads').getPublicUrl(data.path)
  await prisma.pembayaran.update({ where: { pesanan_id }, data: { foto_bukti_url: urlData.publicUrl, status: 'menunggu_konfirmasi' } })
  return NextResponse.json({ url: urlData.publicUrl, message: 'Bukti transfer berhasil diupload' })
}
