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
  const isPublic = searchParams.get("public") === "true";

  if (isPublic) {
    const where: any = {};
    if (provinsi) where.provinsi = provinsi;
    if (kabupaten) where.kabupaten = kabupaten;
    const lapangan = await prisma.lapangan.findMany({
      where,
      include: {
        fotoLapangan: { take: 1 },
        slotHarga: true,
        admin: { select: { nama: true } },
      },
    });
    return NextResponse.json(lapangan);
  }

  const lapanganList = await prisma.lapangan.findMany({
    where: { adminId: user.id },
    include: {
      fotoLapangan: true,
      slotHarga: true,
      _count: { select: { jadwal: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(lapanganList);
}

export async function POST(req: NextRequest) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  if (user.role !== "ADMIN_LAPANGAN") {
    return NextResponse.json({ error: "Hanya admin lapangan yang bisa mendaftarkan lapangan" }, { status: 403 });
  }

  const existingLapangan = await prisma.lapangan.findFirst({
    where: { adminId: user.id }
  });

  if (existingLapangan) {
    return NextResponse.json({ error: "Satu akun admin hanya bisa mendaftarkan 1 lapangan." }, { status: 400 });
  }

  const body = await req.json();
  const { nama, deskripsi, alamat, provinsi, kabupaten, jenisRumput, kapasitas, fasilitas } = body;
  if (!nama || !provinsi || !kabupaten) {
    return NextResponse.json({ error: "Nama, provinsi, dan kabupaten wajib diisi" }, { status: 400 });
  }

  const lapangan = await prisma.lapangan.create({
    data: {
      adminId: user.id,
      nama, deskripsi, alamat, provinsi, kabupaten,
      jenisRumput: jenisRumput || "SINTETIS",
      kapasitas: kapasitas ? parseInt(kapasitas) : null,
      fasilitas,
    },
  });
  return NextResponse.json(lapangan, { status: 201 });
}
