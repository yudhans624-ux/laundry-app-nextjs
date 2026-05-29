import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  const { token } = await req.json()
  await prisma.user.update({ where: { id: session.user.id }, data: { fcm_token: token } })
  return NextResponse.json({ message: 'FCM token disimpan' })
}
