import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id:true, name:true, email:true, role:true, phone:true, photo:true, lat:true, lng:true, is_active:true, created_at:true } })
  return NextResponse.json(user)
}

export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { name, phone, photo } = await req.json()
  const user = await prisma.user.update({ where: { id: session.user.id }, data: { ...(name && {name}), ...(phone && {phone}), ...(photo && {photo}) }, select: { id:true, name:true, email:true, phone:true, photo:true } })
  return NextResponse.json(user)
}
