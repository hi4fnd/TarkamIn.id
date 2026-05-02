import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function GET(req: NextRequest) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const timList = await prisma.tim.findMany({
    where: { userId: user.id },
    include: { pemain: true, _count: { select: { pemain: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(timList);
}

export async function POST(req: NextRequest) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const body = await req.json();
  const { nama, deskripsi, level, provinsi, kabupaten } = body;

  if (!nama) return NextResponse.json({ error: "Nama tim wajib diisi" }, { status: 400 });

  const tim = await prisma.tim.create({
    data: { userId: user.id, nama, deskripsi, level: level || "PEMULA", provinsi, kabupaten },
  });

  return NextResponse.json(tim, { status: 201 });
}
