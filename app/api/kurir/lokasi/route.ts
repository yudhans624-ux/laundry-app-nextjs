import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'kurir') return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { lat, lng, is_active } = await req.json()
  await prisma.user.update({ where: { id: session.user.id }, data: { ...(lat !== undefined && { lat: parseFloat(lat) }), ...(lng !== undefined && { lng: parseFloat(lng) }), ...(is_active !== undefined && { is_active }) } })
  return NextResponse.json({ message: 'Lokasi diperbarui' })
}
