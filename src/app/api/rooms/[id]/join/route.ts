import { jsonError, requireUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function POST(_request: Request, context: RouteContext<"/api/rooms/[id]/join">) {
  const user = await requireUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await context.params;

  const room = await prisma.$transaction(async (tx) => {
    const target = await tx.room.findUnique({ where: { id } });
    if (!target || target.status !== "waiting" || target.opponentId) {
      throw new Error("ROOM_UNAVAILABLE");
    }
    if (target.creatorId === user.id) {
      throw new Error("OWN_ROOM");
    }

    const account = await tx.user.findUnique({ where: { id: user.id } });
    if (!account || account.credits < target.betAmount) {
      throw new Error("INSUFFICIENT_CREDITS");
    }

    await tx.user.update({
      where: { id: user.id },
      data: { credits: { decrement: target.betAmount } },
    });

    await tx.transaction.create({
      data: {
        userId: user.id,
        type: "bet_lock",
        amount: -target.betAmount,
        note: `Locked credits joining room ${target.id}`,
      },
    });

    return tx.room.update({
      where: { id },
      data: { opponentId: user.id, status: "matched" },
    });
  }).catch((error) => {
    return (error as Error).message;
  });

  if (typeof room === "string") {
    const message =
      room === "INSUFFICIENT_CREDITS"
        ? "Insufficient credits."
        : room === "OWN_ROOM"
          ? "You cannot join your own room."
          : "Room is no longer available.";
    return jsonError(message, 400);
  }

  return Response.json({ room });
}
