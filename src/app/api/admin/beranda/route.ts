import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function GET() {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  if (user.role !== "ADMIN_LAPANGAN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Ambil semua lapangan milik admin
  const lapanganList = await prisma.lapangan.findMany({
    where: { adminId: user.id },
    select: { id: true, nama: true },
  });

  const lapanganIds = lapanganList.map((l) => l.id);

  const today = new Date().toISOString().split("T")[0];
  const in30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  // Ambil upcoming matches dari jadwal yang BOOKED
  const upcomingJadwal = await prisma.jadwalLapangan.findMany({
    where: {
      lapanganId: { in: lapanganIds },
      status: "BOOKED",
      tanggal: { gte: today, lte: in30Days },
    },
    orderBy: [{ tanggal: "asc" }, { jamMulai: "asc" }],
    include: {
      lapangan: { select: { id: true, nama: true } },
      sparingMatch: {
        include: {
          sparingRequest: {
            include: {
              timPenyerang: { select: { id: true, nama: true, level: true, logoUrl: true } },
              timBertahan: { select: { id: true, nama: true, level: true, logoUrl: true } },
            },
          },
          pembayaran: {
            select: { id: true, timId: true, status: true, jumlah: true },
          },
        },
      },
    },
  });

  // Stats bulan ini
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const matchBulanIni = await prisma.jadwalLapangan.count({
    where: {
      lapanganId: { in: lapanganIds },
      status: "BOOKED",
      tanggal: { gte: startOfMonth.toISOString().split("T")[0] },
    },
  });

  // Pendapatan bulan ini (pembayaran DIBAYAR)
  const pembayaranBulanIni = await prisma.pembayaran.findMany({
    where: {
      status: "DIBAYAR",
      dibayarPada: { gte: startOfMonth },
      match: {
        lapanganId: { in: lapanganIds },
      },
    },
    select: { jumlah: true },
  });
  const pendapatanBulanIni = pembayaranBulanIni.reduce(
    (sum, p) => sum + p.jumlah,
    0
  );

  return NextResponse.json({
    stats: {
      totalLapangan: lapanganList.length,
      matchBulanIni,
      pendapatanBulanIni,
    },
    upcomingMatches: upcomingJadwal,
  });
}
