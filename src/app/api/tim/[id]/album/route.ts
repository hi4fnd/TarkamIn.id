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
  const foto = await prisma.albumFoto.create({
    data: { timId: id, url: body.url, caption: body.caption },
  });
  return NextResponse.json(foto, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const tim = await prisma.tim.findUnique({ where: { id } });
  if (!tim || tim.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const fotoId = req.nextUrl.searchParams.get("fotoId");
  if (!fotoId) return NextResponse.json({ error: "fotoId diperlukan" }, { status: 400 });

  await prisma.albumFoto.delete({ where: { id: fotoId } });
  return NextResponse.json({ message: "Foto dihapus" });
}
