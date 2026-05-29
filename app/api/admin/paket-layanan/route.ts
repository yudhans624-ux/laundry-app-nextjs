import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const paket = await prisma.paketLayanan.findMany({ where: { is_active: true }, orderBy: { price_per_kg: 'asc' } })
  return NextResponse.json(paket)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { name, description, price_per_kg, estimation_days } = await req.json()
  const paket = await prisma.paketLayanan.create({ data: { name, description, price_per_kg: parseFloat(price_per_kg), estimation_days: parseInt(estimation_days) } })
  return NextResponse.json(paket, { status: 201 })
}

export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { id, name, description, price_per_kg, estimation_days, is_active } = await req.json()
  const paket = await prisma.paketLayanan.update({ where: { id }, data: { name, description, price_per_kg: parseFloat(price_per_kg), estimation_days: parseInt(estimation_days), is_active } })
  return NextResponse.json(paket)
}

export async function DELETE(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  await prisma.paketLayanan.update({ where: { id: searchParams.get('id')! }, data: { is_active: false } })
  return NextResponse.json({ message: 'Paket dinonaktifkan' })
}
