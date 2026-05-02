import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET /api/sparing/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const sparing = await prisma.sparingRequest.findUnique({
    where: { id },
    include: {
      timPenyerang: {
        include: { pemain: true },
      },
      timBertahan: {
        include: { pemain: true },
      },
      sparingMatch: {
        include: {
          lapangan: {
            include: { slotHarga: true, fotoLapangan: { take: 1 } },
          },
          jadwal: true,
          pembayaran: {
            include: { tim: { select: { id: true, nama: true } } },
          },
        },
      },
      poolingVote: {
        include: {
          lapangan: { select: { id: true, nama: true, alamat: true } },
          tim: { select: { id: true, nama: true } },
        },
      },
    },
  });

  if (!sparing) return NextResponse.json({ error: "Sparing tidak ditemukan" }, { status: 404 });
  return NextResponse.json(sparing);
}

// PATCH /api/sparing/[id] - terima/tolak/update sparing
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { action, timBertahanId, lapanganId, jadwalId, totalHarga } = body;

  const sparing = await prisma.sparingRequest.findUnique({
    where: { id },
    include: { timPenyerang: true, timBertahan: true },
  });
  if (!sparing) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });

  if (action === "TERIMA") {
    // Tim bertahan menerima tantangan
    const updated = await prisma.sparingRequest.update({
      where: { id },
      data: {
        timBertahanId,
        status: "NEGOSIASI",
        deadlineDeal: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    // Notif ke tim penyerang
    await prisma.notifikasi.create({
      data: {
        userId: sparing.timPenyerang.userId,
        judul: "Tantangan Diterima! 🎉",
        pesan: `Sparing request kamu diterima, segera pilih lapangan!`,
        tipe: "SPARING_DEAL",
        linkUrl: `/dashboard/sparing/${id}`,
      },
    });

    return NextResponse.json(updated);
  }

  if (action === "DEAL") {
    // Konfirmasi deal - buat sparing match
    if (!lapanganId || !jadwalId || !totalHarga) {
      return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
    }

    const deadline = new Date();
    deadline.setMinutes(deadline.getMinutes() + 20);

    const [updatedSparing, match] = await prisma.$transaction([
      prisma.sparingRequest.update({
        where: { id },
        data: { status: "DEAL" },
      }),
      prisma.sparingMatch.create({
        data: {
          sparingRequestId: id,
          lapanganId,
          jadwalId,
          totalHarga: parseInt(totalHarga),
          status: "MENUNGGU_PEMBAYARAN",
          deadlinePembayaran: deadline,
        },
      }),
      prisma.jadwalLapangan.update({
        where: { id: jadwalId },
        data: { status: "BOOKED" },
      }),
    ]);

    // Buat record pembayaran untuk kedua tim
    const perTim = Math.ceil(parseInt(totalHarga) / 2);
    await prisma.$transaction([
      prisma.pembayaran.create({
        data: {
          matchId: match.id,
          timId: sparing.timPenyerangId,
          jumlah: perTim,
          status: "MENUNGGU",
        },
      }),
      prisma.pembayaran.create({
        data: {
          matchId: match.id,
          timId: sparing.timBertahanId!,
          jumlah: perTim,
          status: "MENUNGGU",
        },
      }),
    ]);

    // Notifikasi pembayaran
    if (sparing.timBertahan) {
      const timBertahan = await prisma.tim.findUnique({ where: { id: sparing.timBertahanId! } });
      const timPenyerang = await prisma.tim.findUnique({ where: { id: sparing.timPenyerangId } });
      if (timBertahan && timPenyerang) {
        await prisma.notifikasi.createMany({
          data: [
            {
              userId: timPenyerang.userId,
              judul: "Segera Bayar! ⏰",
              pesan: `Selesaikan pembayaran dalam 20 menit untuk konfirmasi sparing`,
              tipe: "PAYMENT",
              linkUrl: `/dashboard/sparing/${id}/bayar`,
            },
            {
              userId: timBertahan.userId,
              judul: "Segera Bayar! ⏰",
              pesan: `Selesaikan pembayaran dalam 20 menit untuk konfirmasi sparing`,
              tipe: "PAYMENT",
              linkUrl: `/dashboard/sparing/${id}/bayar`,
            },
          ],
        });
      }
    }

    return NextResponse.json(match, { status: 201 });
  }

  if (action === "BATAL") {
    const updated = await prisma.sparingRequest.update({
      where: { id },
      data: { status: "DIBATALKAN" },
    });
    return NextResponse.json(updated);
  }

  return NextResponse.json({ error: "Action tidak valid" }, { status: 400 });
}
