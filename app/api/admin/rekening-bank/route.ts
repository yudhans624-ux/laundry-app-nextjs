import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const rekening = await prisma.rekeningBank.findMany({ where: { is_active: true }, orderBy: { created_at: 'asc' } })
  return NextResponse.json(rekening)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { nama_bank, nomor_rekening, atas_nama } = await req.json()
  const rek = await prisma.rekeningBank.create({ data: { nama_bank, nomor_rekening, atas_nama } })
  return NextResponse.json(rek, { status: 201 })
}

export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id, nama_bank, nomor_rekening, atas_nama, is_active } = await req.json()
  await prisma.rekeningBank.update({ where: { id }, data: { nama_bank, nomor_rekening, atas_nama, is_active } })
  return NextResponse.json({ message: 'Rekening diperbarui' })
}

export async function DELETE(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  await prisma.rekeningBank.update({ where: { id: searchParams.get('id')! }, data: { is_active: false } })
  return NextResponse.json({ message: 'Rekening dihapus' })
}
