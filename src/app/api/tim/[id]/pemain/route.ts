import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const tim = await prisma.tim.findUnique({ where: { id } });
  if (!tim || tim.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { nama, nomorPunggung, posisi } = body;
  if (!nama || !nomorPunggung) return NextResponse.json({ error: "Nama dan nomor punggung wajib diisi" }, { status: 400 });

  const pemain = await prisma.pemain.create({
    data: { timId: id, nama, nomorPunggung: parseInt(nomorPunggung), posisi },
  });
  return NextResponse.json(pemain, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const tim = await prisma.tim.findUnique({ where: { id } });
  if (!tim || tim.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const pemainId = req.nextUrl.searchParams.get("pemainId");
  if (!pemainId) return NextResponse.json({ error: "pemainId diperlukan" }, { status: 400 });

  await prisma.pemain.delete({ where: { id: pemainId } });
  return NextResponse.json({ message: "Pemain berhasil dihapus" });
}
