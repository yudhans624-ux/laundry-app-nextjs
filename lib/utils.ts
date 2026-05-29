export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount)
}

export function formatTanggal(date: string | Date): string {
  return new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function formatWaktu(date: string | Date): string {
  return new Date(date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

export function formatTanggalWaktu(date: string | Date): string {
  return `${formatTanggal(date)}, ${formatWaktu(date)}`
}

export const STATUS_LABEL: Record<string, string> = {
  menunggu_konfirmasi: 'Menunggu Konfirmasi',
  dikonfirmasi: 'Dikonfirmasi',
  menunggu_kurir: 'Menunggu Kurir',
  kurir_menuju_pickup: 'Kurir Menuju Lokasi',
  pickup_selesai: 'Pickup Selesai',
  sedang_diproses: 'Sedang Diproses',
  siap_antar: 'Siap Diantar',
  kurir_menuju_antar: 'Kurir Mengantar',
  delivery_selesai: 'Terkirim',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
}

export const STATUS_COLOR: Record<string, string> = {
  menunggu_konfirmasi: 'badge-warning',
  dikonfirmasi: 'badge-info',
  menunggu_kurir: 'badge-warning',
  kurir_menuju_pickup: 'badge-primary',
  pickup_selesai: 'badge-primary',
  sedang_diproses: 'badge-primary',
  siap_antar: 'badge-info',
  kurir_menuju_antar: 'badge-primary',
  delivery_selesai: 'badge-success',
  selesai: 'badge-success',
  dibatalkan: 'badge-danger',
}

export const METODE_LABEL: Record<string, string> = {
  cod: 'COD (Bayar saat pickup)',
  cash_kurir: 'Cash ke Kurir',
  cash_admin: 'Cash ke Admin',
  transfer: 'Transfer Bank',
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

export const STATUS_STEPS = [
  { key: 'menunggu_konfirmasi', label: 'Pesanan Masuk' },
  { key: 'dikonfirmasi', label: 'Dikonfirmasi' },
  { key: 'menunggu_kurir', label: 'Cari Kurir' },
  { key: 'kurir_menuju_pickup', label: 'Pickup' },
  { key: 'sedang_diproses', label: 'Diproses' },
  { key: 'kurir_menuju_antar', label: 'Pengiriman' },
  { key: 'selesai', label: 'Selesai' },
]
