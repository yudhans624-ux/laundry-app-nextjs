-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('admin', 'pelanggan', 'kurir');

-- CreateEnum
CREATE TYPE "StatusPesanan" AS ENUM ('menunggu_konfirmasi', 'dikonfirmasi', 'menunggu_kurir', 'kurir_menuju_pickup', 'pickup_selesai', 'sedang_diproses', 'siap_antar', 'kurir_menuju_antar', 'delivery_selesai', 'selesai', 'dibatalkan');

-- CreateEnum
CREATE TYPE "MetodePembayaran" AS ENUM ('cod', 'cash_kurir', 'cash_admin', 'transfer');

-- CreateEnum
CREATE TYPE "StatusPembayaran" AS ENUM ('menunggu', 'menunggu_konfirmasi', 'lunas', 'ditolak');

-- CreateEnum
CREATE TYPE "JenisTugas" AS ENUM ('pickup', 'delivery');

-- CreateEnum
CREATE TYPE "StatusTugas" AS ENUM ('menunggu', 'menuju_lokasi', 'selesai');

-- CreateTable
CREATE TABLE IF NOT EXISTS "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'pelanggan',
    "phone" TEXT,
    "photo" TEXT,
    "fcm_token" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "paket_layanan" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price_per_kg" DOUBLE PRECISION NOT NULL,
    "estimation_days" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "paket_layanan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "pesanan" (
    "id" TEXT NOT NULL,
    "kode_pesanan" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "paket_id" TEXT NOT NULL,
    "estimasi_berat" DOUBLE PRECISION NOT NULL,
    "berat_aktual" DOUBLE PRECISION,
    "total_harga" DOUBLE PRECISION NOT NULL,
    "alamat_pickup" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "tanggal_pickup" TIMESTAMP(3) NOT NULL,
    "jam_pickup" TEXT NOT NULL,
    "catatan" TEXT,
    "qr_code" TEXT,
    "status" "StatusPesanan" NOT NULL DEFAULT 'menunggu_konfirmasi',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pesanan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "pembayaran" (
    "id" TEXT NOT NULL,
    "pesanan_id" TEXT NOT NULL,
    "metode" "MetodePembayaran" NOT NULL,
    "status" "StatusPembayaran" NOT NULL DEFAULT 'menunggu',
    "foto_bukti_url" TEXT,
    "dikonfirmasi_oleh" TEXT,
    "tanggal_konfirmasi" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pembayaran_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "kurir_tugas" (
    "id" TEXT NOT NULL,
    "pesanan_id" TEXT NOT NULL,
    "kurir_id" TEXT NOT NULL,
    "jenis" "JenisTugas" NOT NULL,
    "status" "StatusTugas" NOT NULL DEFAULT 'menunggu',
    "foto_bukti_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "kurir_tugas_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "status_pesanan" (
    "id" TEXT NOT NULL,
    "pesanan_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "keterangan" TEXT,
    "dibuat_oleh" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "status_pesanan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "rating" (
    "id" TEXT NOT NULL,
    "pesanan_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "kurir_id" TEXT,
    "bintang" INTEGER NOT NULL,
    "ulasan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "rating_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "notifikasi" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "pesanan_id" TEXT,
    "judul" TEXT NOT NULL,
    "pesan" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "notifikasi_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "rekening_bank" (
    "id" TEXT NOT NULL,
    "nama_bank" TEXT NOT NULL,
    "nomor_rekening" TEXT NOT NULL,
    "atas_nama" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "rekening_bank_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX IF NOT EXISTS "pesanan_kode_pesanan_key" ON "pesanan"("kode_pesanan");
CREATE UNIQUE INDEX IF NOT EXISTS "pembayaran_pesanan_id_key" ON "pembayaran"("pesanan_id");
CREATE UNIQUE INDEX IF NOT EXISTS "rating_pesanan_id_key" ON "rating"("pesanan_id");

-- AddForeignKey (with IF NOT EXISTS workaround)
DO $$ BEGIN
  ALTER TABLE "pesanan" ADD CONSTRAINT "pesanan_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "pesanan" ADD CONSTRAINT "pesanan_paket_id_fkey" FOREIGN KEY ("paket_id") REFERENCES "paket_layanan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_pesanan_id_fkey" FOREIGN KEY ("pesanan_id") REFERENCES "pesanan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_dikonfirmasi_oleh_fkey" FOREIGN KEY ("dikonfirmasi_oleh") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "kurir_tugas" ADD CONSTRAINT "kurir_tugas_pesanan_id_fkey" FOREIGN KEY ("pesanan_id") REFERENCES "pesanan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "kurir_tugas" ADD CONSTRAINT "kurir_tugas_kurir_id_fkey" FOREIGN KEY ("kurir_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "status_pesanan" ADD CONSTRAINT "status_pesanan_pesanan_id_fkey" FOREIGN KEY ("pesanan_id") REFERENCES "pesanan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "status_pesanan" ADD CONSTRAINT "status_pesanan_dibuat_oleh_fkey" FOREIGN KEY ("dibuat_oleh") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "rating" ADD CONSTRAINT "rating_pesanan_id_fkey" FOREIGN KEY ("pesanan_id") REFERENCES "pesanan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "rating" ADD CONSTRAINT "rating_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "notifikasi" ADD CONSTRAINT "notifikasi_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "notifikasi" ADD CONSTRAINT "notifikasi_pesanan_id_fkey" FOREIGN KEY ("pesanan_id") REFERENCES "pesanan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
