import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helper";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const result = await requireAuth();
  if ("error" in result) return result.error;
  const { user } = result;

  const { id } = await params;
  const body = await req.json();
  const { timId, lapanganId } = body;

  const tim = await prisma.tim.findUnique({ where: { id: timId } });
  if (!tim || tim.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const vote = await prisma.poolingVote.upsert({
    where: { sparingRequestId_timId: { sparingRequestId: id, timId } },
    update: { lapanganId },
    create: { sparingRequestId: id, timId, lapanganId },
  });

  const sparing = await prisma.sparingRequest.findUnique({
    where: { id },
    include: { poolingVote: true },
  });

  if (sparing && sparing.timBertahanId && sparing.poolingVote.length >= 2) {
    const votes = sparing.poolingVote;
    const semuaSama = votes.every((v) => v.lapanganId === votes[0].lapanganId);
    if (semuaSama) {
      await prisma.sparingRequest.update({ where: { id }, data: { status: "NEGOSIASI" } });
    }
  }

  return NextResponse.json(vote, { status: 201 });
}
