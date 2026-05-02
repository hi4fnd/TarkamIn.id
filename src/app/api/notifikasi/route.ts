import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function GET(req: NextRequest) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const notifikasi = await prisma.notifikasi.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return NextResponse.json(notifikasi);
}

export async function PATCH(req: NextRequest) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  await prisma.notifikasi.updateMany({
    where: { userId: user.id, dibaca: false },
    data: { dibaca: true },
  });
  return NextResponse.json({ message: "Semua notifikasi telah dibaca" });
}
