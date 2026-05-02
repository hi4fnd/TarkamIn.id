import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lapangan = await prisma.lapangan.findUnique({
    where: { id },
    include: {
      fotoLapangan: true,
      slotHarga: true,
      admin: { select: { nama: true, telepon: true } },
    },
  });
  if (!lapangan) return NextResponse.json({ error: "Lapangan tidak ditemukan" }, { status: 404 });
  return NextResponse.json(lapangan);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const lapangan = await prisma.lapangan.findUnique({ where: { id } });
  if (!lapangan || lapangan.adminId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const updated = await prisma.lapangan.update({
    where: { id },
    data: {
      nama: body.nama, deskripsi: body.deskripsi, alamat: body.alamat,
      provinsi: body.provinsi, kabupaten: body.kabupaten, jenisRumput: body.jenisRumput,
      kapasitas: body.kapasitas ? parseInt(body.kapasitas) : undefined,
      fasilitas: body.fasilitas,
    },
  });
  return NextResponse.json(updated);
}
