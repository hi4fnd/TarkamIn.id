import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const lapangan = await prisma.lapangan.findUnique({ where: { id } });
  if (!lapangan || lapangan.adminId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const foto = await prisma.fotoLapangan.create({
    data: { lapanganId: id, url: body.url, caption: body.caption },
  });
  return NextResponse.json(foto, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const lapangan = await prisma.lapangan.findUnique({ where: { id } });
  if (!lapangan || lapangan.adminId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = req.nextUrl;
  const fotoId = searchParams.get("fotoId");
  if (!fotoId) return NextResponse.json({ error: "fotoId wajib diisi" }, { status: 400 });

  await prisma.fotoLapangan.delete({ where: { id: fotoId } });
  return NextResponse.json({ success: true });
}
