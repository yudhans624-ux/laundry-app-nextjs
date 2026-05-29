import { redirect } from 'next/navigation'
import { auth } from '@/auth'

export default async function HomePage() {
  const session = await auth()

  if (!session) redirect('/login')

  const role = session.user.role
  if (role === 'admin') redirect('/admin/dashboard')
  if (role === 'pelanggan') redirect('/pelanggan/home')
  if (role === 'kurir') redirect('/kurir/home')

  redirect('/login')
}
