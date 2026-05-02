import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function POST(req: NextRequest, { params }: { params: Promise<{ matchId: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { matchId } = await params;
  const body = await req.json();
  const { timId, metodeBayar } = body;

  const tim = await prisma.tim.findUnique({ where: { id: timId } });
  if (!tim || tim.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const match = await prisma.sparingMatch.findUnique({ where: { id: matchId }, include: { pembayaran: true } });
  if (!match) return NextResponse.json({ error: "Match tidak ditemukan" }, { status: 404 });

  if (match.deadlinePembayaran && new Date() > match.deadlinePembayaran) {
    await prisma.$transaction([
      prisma.sparingMatch.update({ where: { id: matchId }, data: { status: "DIBATALKAN" } }),
      prisma.jadwalLapangan.update({ where: { id: match.jadwalId }, data: { status: "AVAILABLE" } }),
      prisma.sparingRequest.update({ where: { id: match.sparingRequestId }, data: { status: "DIBATALKAN" } }),
    ]);
    return NextResponse.json({ error: "Waktu pembayaran habis, booking dibatalkan" }, { status: 400 });
  }

  await prisma.pembayaran.updateMany({
    where: { matchId, timId },
    data: { status: "DIBAYAR", metodeBayar: metodeBayar || "SIMULASI", dibayarPada: new Date() },
  });

  const semuaPembayaran = await prisma.pembayaran.findMany({ where: { matchId } });
  const semuaBayar = semuaPembayaran.every((p) => p.status === "DIBAYAR");

  if (semuaBayar) {
    await prisma.sparingMatch.update({ where: { id: matchId }, data: { status: "DIKONFIRMASI" } });

    const match2 = await prisma.sparingMatch.findUnique({
      where: { id: matchId },
      include: {
        sparingRequest: { include: { timPenyerang: true, timBertahan: true } },
        lapangan: true,
        jadwal: true,
      },
    });

    if (match2?.sparingRequest) {
      const { timPenyerang, timBertahan } = match2.sparingRequest;
      const notifBase = {
        judul: "Booking Dikonfirmasi! ✅",
        pesan: `Sparing di ${match2.lapangan.nama} pada ${match2.jadwal.tanggal} jam ${match2.jadwal.jamMulai} sudah dikonfirmasi`,
        tipe: "BOOKING_CONFIRMED",
        linkUrl: `/dashboard/sparing/${match2.sparingRequestId}`,
      };
      const notifData = [{ ...notifBase, userId: timPenyerang.userId }];
      if (timBertahan) notifData.push({ ...notifBase, userId: timBertahan.userId });
      await prisma.notifikasi.createMany({ data: notifData });
    }
  }

  return NextResponse.json({ message: "Pembayaran berhasil", semuaBayar });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ matchId: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;

  const { matchId } = await params;
  const pembayaran = await prisma.pembayaran.findMany({
    where: { matchId },
    include: { tim: { select: { id: true, nama: true } } },
  });
  return NextResponse.json(pembayaran);
}
