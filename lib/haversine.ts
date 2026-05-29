/**
 * Haversine Formula — Menghitung jarak antara dua koordinat GPS
 * Algoritma utama untuk fitur nearest neighbor kurir
 */

const EARTH_RADIUS_KM = 6371

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

/**
 * Hitung jarak antara dua titik koordinat GPS menggunakan Haversine Formula
 * @returns Jarak dalam kilometer
 */
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = EARTH_RADIUS_KM * c

  return Math.round(distance * 100) / 100 // 2 desimal
}

/**
 * Estimasi waktu tempuh dalam menit
 * Asumsi kecepatan rata-rata 30 km/jam di area perkotaan
 */
export function estimasiWaktu(jarakKm: number): number {
  const kecepatanKmPerMenit = 30 / 60
  return Math.ceil(jarakKm / kecepatanKmPerMenit)
}

export interface KurirWithDistance {
  id: string
  name: string
  phone: string | null
  lat: number
  lng: number
  fcm_token: string | null
  jarak_km: number
  estimasi_menit: number
}

/**
 * Nearest Neighbor Algorithm — Cari kurir terdekat dari lokasi pesanan
 * @param pesananLat Latitude lokasi pesanan
 * @param pesananLng Longitude lokasi pesanan
 * @param kurirList List kurir aktif
 * @returns Kurir terdekat dengan jaraknya
 */
export function findNearestKurir(
  pesananLat: number,
  pesananLng: number,
  kurirList: Array<{
    id: string
    name: string
    phone: string | null
    lat: number | null
    lng: number | null
    fcm_token: string | null
  }>
): KurirWithDistance | null {
  const kurirWithDistance: KurirWithDistance[] = kurirList
    .filter((k) => k.lat !== null && k.lng !== null)
    .map((k) => {
      const jarak = haversineDistance(pesananLat, pesananLng, k.lat!, k.lng!)
      return {
        id: k.id,
        name: k.name,
        phone: k.phone,
        lat: k.lat!,
        lng: k.lng!,
        fcm_token: k.fcm_token,
        jarak_km: jarak,
        estimasi_menit: estimasiWaktu(jarak),
      }
    })
    .sort((a, b) => a.jarak_km - b.jarak_km)

  return kurirWithDistance.length > 0 ? kurirWithDistance[0] : null
}

/**
 * Sort semua kurir berdasarkan jarak (untuk tampilan list)
 */
export function sortKurirByDistance(
  pesananLat: number,
  pesananLng: number,
  kurirList: Array<{
    id: string
    name: string
    phone: string | null
    lat: number | null
    lng: number | null
    fcm_token: string | null
  }>
): KurirWithDistance[] {
  return kurirList
    .filter((k) => k.lat !== null && k.lng !== null)
    .map((k) => {
      const jarak = haversineDistance(pesananLat, pesananLng, k.lat!, k.lng!)
      return {
        id: k.id,
        name: k.name,
        phone: k.phone,
        lat: k.lat!,
        lng: k.lng!,
        fcm_token: k.fcm_token,
        jarak_km: jarak,
        estimasi_menit: estimasiWaktu(jarak),
      }
    })
    .sort((a, b) => a.jarak_km - b.jarak_km)
}
