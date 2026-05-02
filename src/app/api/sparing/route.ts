import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function GET(req: NextRequest) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { searchParams } = req.nextUrl;
  const provinsi = searchParams.get("provinsi");
  const kabupaten = searchParams.get("kabupaten");
  const timId = searchParams.get("timId");

  if (provinsi || kabupaten) {
    const where: any = { status: "MENUNGGU" };
    if (provinsi) where.provinsi = provinsi;
    if (kabupaten) where.kabupaten = kabupaten;
    const sparing = await prisma.sparingRequest.findMany({
      where,
      include: {
        timPenyerang: { select: { id: true, nama: true, level: true, logoUrl: true, provinsi: true, kabupaten: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(sparing);
  }

  if (timId) {
    const sparing = await prisma.sparingRequest.findMany({
      where: { OR: [{ timPenyerangId: timId }, { timBertahanId: timId }] },
      include: {
        timPenyerang: { select: { id: true, nama: true, level: true, logoUrl: true } },
        timBertahan: { select: { id: true, nama: true, level: true, logoUrl: true } },
        sparingMatch: {
          include: {
            lapangan: { select: { nama: true, alamat: true } },
            jadwal: true,
          },
        },
        poolingVote: {
          include: {
            lapangan: { select: { id: true, nama: true } },
            tim: { select: { id: true, nama: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(sparing);
  }

  return NextResponse.json([]);
}

export async function POST(req: NextRequest) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const body = await req.json();
  const { timPenyerangId, timBertahanId, provinsi, kabupaten, pesan } = body;

  if (!timPenyerangId || !provinsi || !kabupaten) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  }

  const tim = await prisma.tim.findUnique({ where: { id: timPenyerangId } });
  if (!tim || tim.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const deadline = new Date();
  deadline.setHours(deadline.getHours() + 1);

  const sparing = await prisma.sparingRequest.create({
    data: { timPenyerangId, timBertahanId: timBertahanId || null, provinsi, kabupaten, pesan, deadlineDeal: deadline },
    include: { timPenyerang: true, timBertahan: true },
  });

  if (timBertahanId) {
    const timBertahan = await prisma.tim.findUnique({ where: { id: timBertahanId } });
    if (timBertahan) {
      await prisma.notifikasi.create({
        data: {
          userId: timBertahan.userId,
          judul: "Tantangan Sparing Masuk! ⚽",
          pesan: `Tim ${tim.nama} menantang untuk sparing di ${kabupaten}`,
          tipe: "SPARING_REQUEST",
          linkUrl: `/dashboard/sparing/${sparing.id}`,
        },
      });
    }
  }

  return NextResponse.json(sparing, { status: 201 });
}
