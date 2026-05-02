-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "telepon" TEXT,
    "fotoUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Tim" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "deskripsi" TEXT,
    "level" TEXT NOT NULL DEFAULT 'PEMULA',
    "logoUrl" TEXT,
    "provinsi" TEXT,
    "kabupaten" TEXT,
    "isAvailable" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Tim_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Pemain" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "timId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "nomorPunggung" INTEGER NOT NULL,
    "posisi" TEXT,
    "fotoUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Pemain_timId_fkey" FOREIGN KEY ("timId") REFERENCES "Tim" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AlbumFoto" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "timId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "caption" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AlbumFoto_timId_fkey" FOREIGN KEY ("timId") REFERENCES "Tim" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Lapangan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "adminId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "deskripsi" TEXT,
    "alamat" TEXT,
    "provinsi" TEXT NOT NULL,
    "kabupaten" TEXT NOT NULL,
    "jenisRumput" TEXT NOT NULL DEFAULT 'SINTETIS',
    "kapasitas" INTEGER,
    "fasilitas" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Lapangan_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FotoLapangan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "lapanganId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "caption" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FotoLapangan_lapanganId_fkey" FOREIGN KEY ("lapanganId") REFERENCES "Lapangan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SlotHarga" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "lapanganId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "jamMulai" TEXT NOT NULL,
    "jamSelesai" TEXT NOT NULL,
    "harga" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SlotHarga_lapanganId_fkey" FOREIGN KEY ("lapanganId") REFERENCES "Lapangan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "JadwalLapangan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "lapanganId" TEXT NOT NULL,
    "tanggal" TEXT NOT NULL,
    "jamMulai" TEXT NOT NULL,
    "jamSelesai" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "catatan" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "JadwalLapangan_lapanganId_fkey" FOREIGN KEY ("lapanganId") REFERENCES "Lapangan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SparingRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "timPenyerangId" TEXT NOT NULL,
    "timBertahanId" TEXT,
    "provinsi" TEXT NOT NULL,
    "kabupaten" TEXT NOT NULL,
    "pesan" TEXT,
    "status" TEXT NOT NULL DEFAULT 'MENUNGGU',
    "deadlineDeal" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SparingRequest_timPenyerangId_fkey" FOREIGN KEY ("timPenyerangId") REFERENCES "Tim" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SparingRequest_timBertahanId_fkey" FOREIGN KEY ("timBertahanId") REFERENCES "Tim" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PoolingVote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sparingRequestId" TEXT NOT NULL,
    "timId" TEXT NOT NULL,
    "lapanganId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PoolingVote_sparingRequestId_fkey" FOREIGN KEY ("sparingRequestId") REFERENCES "SparingRequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PoolingVote_timId_fkey" FOREIGN KEY ("timId") REFERENCES "Tim" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PoolingVote_lapanganId_fkey" FOREIGN KEY ("lapanganId") REFERENCES "Lapangan" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SparingMatch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sparingRequestId" TEXT NOT NULL,
    "lapanganId" TEXT NOT NULL,
    "jadwalId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'MENUNGGU_PEMBAYARAN',
    "totalHarga" INTEGER NOT NULL,
    "deadlinePembayaran" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SparingMatch_sparingRequestId_fkey" FOREIGN KEY ("sparingRequestId") REFERENCES "SparingRequest" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SparingMatch_lapanganId_fkey" FOREIGN KEY ("lapanganId") REFERENCES "Lapangan" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SparingMatch_jadwalId_fkey" FOREIGN KEY ("jadwalId") REFERENCES "JadwalLapangan" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Pembayaran" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "matchId" TEXT NOT NULL,
    "timId" TEXT NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'MENUNGGU',
    "metodeBayar" TEXT,
    "buktiUrl" TEXT,
    "dibayarPada" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Pembayaran_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "SparingMatch" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Pembayaran_timId_fkey" FOREIGN KEY ("timId") REFERENCES "Tim" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Notifikasi" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "pesan" TEXT NOT NULL,
    "tipe" TEXT NOT NULL,
    "linkUrl" TEXT,
    "dibaca" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notifikasi_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PoolingVote_sparingRequestId_timId_key" ON "PoolingVote"("sparingRequestId", "timId");

-- CreateIndex
CREATE UNIQUE INDEX "SparingMatch_sparingRequestId_key" ON "SparingMatch"("sparingRequestId");

-- CreateIndex
CREATE UNIQUE INDEX "SparingMatch_jadwalId_key" ON "SparingMatch"("jadwalId");
