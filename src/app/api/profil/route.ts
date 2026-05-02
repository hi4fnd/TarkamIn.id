import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function GET() {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const userData = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      nama: true,
      email: true,
      telepon: true,
      role: true,
      fotoUrl: true,
      createdAt: true,
      lapanganList: {
        select: {
          id: true,
          nama: true,
          kabupaten: true,
          provinsi: true,
          isVerified: true,
          _count: { select: { jadwal: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return NextResponse.json(userData);
}

export async function PATCH(req: NextRequest) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const body = await req.json();
  const { nama, telepon } = body;

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      ...(nama && { nama }),
      ...(telepon !== undefined && { telepon }),
    },
    select: { id: true, nama: true, email: true, telepon: true, role: true },
  });

  return NextResponse.json(updated);
}
