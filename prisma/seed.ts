import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Hapus data lama
  await prisma.notifikasi.deleteMany()
  await prisma.rating.deleteMany()
  await prisma.statusPesananLog.deleteMany()
  await prisma.kurirTugas.deleteMany()
  await prisma.pembayaran.deleteMany()
  await prisma.pesanan.deleteMany()
  await prisma.paketLayanan.deleteMany()
  await prisma.rekeningBank.deleteMany()
  await prisma.user.deleteMany()

  // 1. Buat Admin
  const adminPassword = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.create({
    data: {
      name: 'Admin LaundryKu',
      email: 'admin@laundry.com',
      password: adminPassword,
      role: 'admin',
      phone: '08123456789',
      is_active: true,
    },
  })
  console.log('✅ Admin dibuat:', admin.email)

  // 2. Buat Pelanggan Contoh
  const pelangganPassword = await bcrypt.hash('pelanggan123', 12)
  const pelanggan = await prisma.user.create({
    data: {
      name: 'Budi Santoso',
      email: 'budi@gmail.com',
      password: pelangganPassword,
      role: 'pelanggan',
      phone: '08567890123',
      is_active: true,
      lat: -7.7956,
      lng: 110.3695,
    },
  })
  console.log('✅ Pelanggan dibuat:', pelanggan.email)

  // 3. Buat 2 Kurir Contoh
  const kurirPassword = await bcrypt.hash('kurir123', 12)
  const kurir1 = await prisma.user.create({
    data: {
      name: 'Ahmad Fauzi',
      email: 'kurir1@laundry.com',
      password: kurirPassword,
      role: 'kurir',
      phone: '08234567890',
      is_active: true,
      lat: -7.7900,
      lng: 110.3650,
    },
  })
  const kurir2 = await prisma.user.create({
    data: {
      name: 'Siti Rahayu',
      email: 'kurir2@laundry.com',
      password: kurirPassword,
      role: 'kurir',
      phone: '08345678901',
      is_active: true,
      lat: -7.8100,
      lng: 110.3800,
    },
  })
  console.log('✅ Kurir dibuat:', kurir1.email, kurir2.email)

  // 4. Buat 3 Paket Layanan
  const paket1 = await prisma.paketLayanan.create({
    data: {
      name: 'Cuci Kiloan',
      description: 'Layanan cuci standar per kilogram. Pakaian dicuci bersih dan dikeringkan.',
      price_per_kg: 7000,
      estimation_days: 2,
      is_active: true,
    },
  })
  const paket2 = await prisma.paketLayanan.create({
    data: {
      name: 'Cuci + Setrika',
      description: 'Layanan cuci dan setrika premium. Pakaian rapi siap pakai.',
      price_per_kg: 10000,
      estimation_days: 3,
      is_active: true,
    },
  })
  const paket3 = await prisma.paketLayanan.create({
    data: {
      name: 'Express 1 Hari',
      description: 'Layanan kilat selesai dalam 1 hari. Cuci + setrika + parfum.',
      price_per_kg: 15000,
      estimation_days: 1,
      is_active: true,
    },
  })
  console.log('✅ Paket layanan dibuat:', paket1.name, paket2.name, paket3.name)

  // 5. Buat Rekening Bank
  await prisma.rekeningBank.create({
    data: {
      nama_bank: 'BCA',
      nomor_rekening: '1234567890',
      atas_nama: 'LaundryKu',
      is_active: true,
    },
  })
  await prisma.rekeningBank.create({
    data: {
      nama_bank: 'Mandiri',
      nomor_rekening: '0987654321',
      atas_nama: 'LaundryKu',
      is_active: true,
    },
  })
  console.log('✅ Rekening bank dibuat')

  console.log('\n🎉 Seed selesai!')
  console.log('👤 Admin: admin@laundry.com / admin123')
  console.log('👤 Pelanggan: budi@gmail.com / pelanggan123')
  console.log('👤 Kurir 1: kurir1@laundry.com / kurir123')
  console.log('👤 Kurir 2: kurir2@laundry.com / kurir123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
