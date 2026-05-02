import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  if (user.role !== "ADMIN_LAPANGAN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const match = await prisma.sparingMatch.findUnique({
    where: { id },
    include: { lapangan: true },
  });

  if (!match) return NextResponse.json({ error: "Match tidak ditemukan" }, { status: 404 });
  if (match.lapangan.adminId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { skorPenyerang, skorBertahan } = body;

  if (skorPenyerang === undefined || skorBertahan === undefined) {
    return NextResponse.json({ error: "Skor harus diisi" }, { status: 400 });
  }

  const updated = await prisma.sparingMatch.update({
    where: { id },
    data: {
      status: "SELESAI",
      skorPenyerang: parseInt(skorPenyerang),
      skorBertahan: parseInt(skorBertahan),
    },
  });

  return NextResponse.json(updated);
}
