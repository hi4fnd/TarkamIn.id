import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const harga = await prisma.slotHarga.findMany({ where: { lapanganId: id }, orderBy: { jamMulai: "asc" } });
  return NextResponse.json(harga);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const lapangan = await prisma.lapangan.findUnique({ where: { id } });
  if (!lapangan || lapangan.adminId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { label, jamMulai, jamSelesai, harga } = body;
  if (!label || !jamMulai || !jamSelesai || !harga) {
    return NextResponse.json({ error: "Semua field harga wajib diisi" }, { status: 400 });
  }
  const slotHarga = await prisma.slotHarga.create({
    data: { lapanganId: id, label, jamMulai, jamSelesai, harga: parseInt(harga) },
  });
  return NextResponse.json(slotHarga, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const lapangan = await prisma.lapangan.findUnique({ where: { id } });
  if (!lapangan || lapangan.adminId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const hargaId = req.nextUrl.searchParams.get("hargaId");
  if (!hargaId) return NextResponse.json({ error: "hargaId diperlukan" }, { status: 400 });

  await prisma.slotHarga.delete({ where: { id: hargaId } });
  return NextResponse.json({ message: "Harga berhasil dihapus" });
}
