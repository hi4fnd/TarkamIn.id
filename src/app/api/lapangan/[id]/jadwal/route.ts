import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { searchParams } = req.nextUrl;
  const tanggal = searchParams.get("tanggal");
  const where: any = { lapanganId: id };
  if (tanggal) where.tanggal = tanggal;
  const jadwal = await prisma.jadwalLapangan.findMany({
    where,
    orderBy: [{ tanggal: "asc" }, { jamMulai: "asc" }],
    include: {
      sparingMatch: {
        include: {
          sparingRequest: {
            include: {
              timPenyerang: { select: { id: true, nama: true, level: true, logoUrl: true } },
              timBertahan:  { select: { id: true, nama: true, level: true, logoUrl: true } },
            },
          },
          pembayaran: { select: { status: true, timId: true } },
        },
      },
    },
  });
  return NextResponse.json(jadwal);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const lapangan = await prisma.lapangan.findUnique({ where: { id } });
  if (!lapangan || lapangan.adminId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { tanggal, jamMulai, jamSelesai, status, catatan } = body;
  if (!tanggal || !jamMulai || !jamSelesai) {
    return NextResponse.json({ error: "Tanggal, jam mulai, jam selesai wajib diisi" }, { status: 400 });
  }

  const existing = await prisma.jadwalLapangan.findFirst({ where: { lapanganId: id, tanggal, jamMulai } });
  let jadwal;
  if (existing) {
    jadwal = await prisma.jadwalLapangan.update({
      where: { id: existing.id },
      data: { jamSelesai, status: status || existing.status, catatan },
    });
  } else {
    jadwal = await prisma.jadwalLapangan.create({
      data: { lapanganId: id, tanggal, jamMulai, jamSelesai, status: status || "AVAILABLE", catatan },
    });
  }
  return NextResponse.json(jadwal, { status: 201 });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const lapangan = await prisma.lapangan.findUnique({ where: { id } });
  if (!lapangan || lapangan.adminId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { jadwalId, status, catatan } = body;
  const updated = await prisma.jadwalLapangan.update({ where: { id: jadwalId }, data: { status, catatan } });
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const lapangan = await prisma.lapangan.findUnique({ where: { id } });
  if (!lapangan || lapangan.adminId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = req.nextUrl;
  const jadwalId = searchParams.get("jadwalId");
  if (!jadwalId) return NextResponse.json({ error: "jadwalId wajib diisi" }, { status: 400 });

  const slot = await prisma.jadwalLapangan.findUnique({ where: { id: jadwalId } });
  if (!slot) return NextResponse.json({ error: "Jadwal tidak ditemukan" }, { status: 404 });
  if (slot.status === "BOOKED") return NextResponse.json({ error: "Tidak bisa hapus slot yang sudah dipesan" }, { status: 400 });

  await prisma.jadwalLapangan.delete({ where: { id: jadwalId } });
  return NextResponse.json({ success: true });
}
