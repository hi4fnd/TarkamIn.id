import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tim = await prisma.tim.findUnique({
    where: { id },
    include: {
      pemain: { orderBy: { nomorPunggung: "asc" } },
      albumFoto: { orderBy: { createdAt: "desc" } },
      user: { select: { nama: true, email: true } },
    },
  });
  if (!tim) return NextResponse.json({ error: "Tim tidak ditemukan" }, { status: 404 });
  return NextResponse.json(tim);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const tim = await prisma.tim.findUnique({ where: { id } });
  if (!tim || tim.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const updated = await prisma.tim.update({
    where: { id },
    data: {
      nama: body.nama, deskripsi: body.deskripsi, level: body.level,
      provinsi: body.provinsi, kabupaten: body.kabupaten,
      logoUrl: body.logoUrl, isAvailable: body.isAvailable,
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const tim = await prisma.tim.findUnique({ where: { id } });
  if (!tim || tim.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.tim.delete({ where: { id } });
  return NextResponse.json({ message: "Tim berhasil dihapus" });
}
