import { prisma } from './prisma'
import { StatusPesanan } from '@prisma/client'

/**
 * FIFO Queue — First In First Out untuk antrian pesanan
 * Pesanan terlama (created_at terkecil) diproses pertama
 */

/**
 * Ambil semua pesanan dengan urutan FIFO (terlama pertama)
 */
export async function getFifoPesanan(status?: StatusPesanan[]) {
  return prisma.pesanan.findMany({
    where: status ? { status: { in: status } } : undefined,
    orderBy: { created_at: 'asc' }, // FIFO: terlama tampil pertama
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      paket: { select: { id: true, name: true, price_per_kg: true } },
      pembayaran: true,
      kurir_tugas: {
        include: {
          kurir: { select: { id: true, name: true, phone: true } },
        },
      },
      _count: { select: { status_log: true } },
    },
  })
}

/**
 * Hitung waktu tunggu pesanan dalam menit
 */
export function hitungWaktuTunggu(createdAt: Date): number {
  const now = new Date()
  const diffMs = now.getTime() - createdAt.getTime()
  return Math.floor(diffMs / (1000 * 60))
}

/**
 * Format waktu tunggu menjadi teks
 */
export function formatWaktuTunggu(createdAt: Date): string {
  const menit = hitungWaktuTunggu(createdAt)
  if (menit < 60) return `${menit} menit`
  const jam = Math.floor(menit / 60)
  const sisaMenit = menit % 60
  if (jam < 24) return `${jam} jam ${sisaMenit} menit`
  const hari = Math.floor(jam / 24)
  return `${hari} hari ${jam % 24} jam`
}

/**
 * Generate kode pesanan unik: LNDR-YYYYMMDD-XXXX
 */
export function generateKodePesanan(): string {
  const now = new Date()
  const tahun = now.getFullYear()
  const bulan = String(now.getMonth() + 1).padStart(2, '0')
  const tanggal = String(now.getDate()).padStart(2, '0')
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `LNDR-${tahun}${bulan}${tanggal}-${random}`
}
