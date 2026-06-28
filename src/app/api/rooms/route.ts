import { jsonError, requireUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

const roomInclude = {
  creator: { select: { id: true, username: true } },
  opponent: { select: { id: true, username: true } },
  winner: { select: { id: true, username: true } },
};

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status") ?? undefined;

  const rooms = await prisma.room.findMany({
    where: status ? { status } : undefined,
    include: roomInclude,
    orderBy: { updatedAt: "desc" },
  });

  return Response.json({ rooms });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { betAmount } = (await request.json()) as { betAmount?: number };
  const value = Number(betAmount);

  if (!Number.isFinite(value) || value < 10 || value > 1000) {
    return jsonError("Bet amount must be between 10 and 1000 credits.");
  }

  const room = await prisma.$transaction(async (tx) => {
    const account = await tx.user.findUnique({ where: { id: user.id } });
    if (!account || account.credits < value) {
      throw new Error("INSUFFICIENT_CREDITS");
    }

    await tx.user.update({
      where: { id: user.id },
      data: { credits: { decrement: value } },
    });

    await tx.transaction.create({
      data: {
        userId: user.id,
        type: "bet_lock",
        amount: -value,
        note: "Locked credits for room creation",
      },
    });

    return tx.room.create({
      data: {
        betAmount: value,
        creatorId: user.id,
      },
      include: roomInclude,
    });
  }).catch((error) => {
    if ((error as Error).message === "INSUFFICIENT_CREDITS") {
      return null;
    }
    throw error;
  });

  if (!room) {
    return jsonError("Insufficient credits.", 400);
  }

  return Response.json({ room });
}
