import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function GET(req: NextRequest) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  if (user.role !== "ADMIN_LAPANGAN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = req.nextUrl;
  const lapanganId = searchParams.get("lapanganId");

  // Ambil lapangan milik admin
  const lapanganWhere: any = { adminId: user.id };
  if (lapanganId) lapanganWhere.id = lapanganId;

  const lapanganList = await prisma.lapangan.findMany({
    where: lapanganWhere,
    select: { id: true, nama: true },
  });
  const lapanganIds = lapanganList.map((l) => l.id);

  // Semua pembayaran untuk lapangan milik admin
  const pembayaranList = await prisma.pembayaran.findMany({
    where: {
      match: { lapanganId: { in: lapanganIds } },
    },
    orderBy: { createdAt: "desc" },
    include: {
      tim: { select: { id: true, nama: true } },
      match: {
        include: {
          lapangan: { select: { id: true, nama: true } },
          jadwal: { select: { tanggal: true, jamMulai: true, jamSelesai: true } },
          sparingRequest: {
            include: {
              timPenyerang: { select: { nama: true } },
              timBertahan: { select: { nama: true } },
            },
          },
        },
      },
    },
  });

  // Hitung saldo
  const sudahDibayar = pembayaranList
    .filter((p) => p.status === "DIBAYAR")
    .reduce((sum, p) => sum + p.jumlah, 0);

  const pending = pembayaranList
    .filter((p) => p.status === "MENUNGGU")
    .reduce((sum, p) => sum + p.jumlah, 0);

  // Transaksi yang sudah match SELESAI = bisa dicairkan
  const bisaDicairkan = pembayaranList
    .filter((p) => p.status === "DIBAYAR" && p.match.status === "SELESAI")
    .reduce((sum, p) => sum + p.jumlah, 0);

  return NextResponse.json({
    saldo: {
      total: sudahDibayar,
      pending,
      bisaDicairkan,
    },
    transaksi: pembayaranList.map((p) => ({
      id: p.id,
      tanggal: p.dibayarPada || p.createdAt,
      tim: p.tim.nama,
      lapangan: p.match.lapangan.nama,
      jadwal: p.match.jadwal,
      matchTim:
        (p.match.sparingRequest?.timPenyerang?.nama || "Tim A") +
        " vs " +
        (p.match.sparingRequest?.timBertahan?.nama || "Tim B"),
      jumlah: p.jumlah,
      status: p.status,
      matchStatus: p.match.status,
      metodeBayar: p.metodeBayar,
    })),
  });
}
