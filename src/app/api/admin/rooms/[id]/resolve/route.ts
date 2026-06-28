import { jsonError, requireAdmin } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, context: RouteContext<"/api/admin/rooms/[id]/resolve">) {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Forbidden", 403);
  }

  const { id } = await context.params;
  const { outcome } = (await request.json()) as {
    outcome?: "creator" | "opponent" | "draw";
  };

  if (!outcome || !["creator", "opponent", "draw"].includes(outcome)) {
    return jsonError("Outcome must be creator, opponent, or draw.");
  }

  const room = await prisma.$transaction(async (tx) => {
    const target = await tx.room.findUnique({ where: { id } });
    if (!target || !target.opponentId || !["disputed", "reporting", "matched"].includes(target.status)) {
      throw new Error("ROOM_NOT_RESOLVABLE");
    }

    const payouts =
      outcome === "draw"
        ? [
            { userId: target.creatorId, amount: target.betAmount, type: "bet_refund" },
            { userId: target.opponentId, amount: target.betAmount, type: "bet_refund" },
          ]
        : [
            {
              userId: outcome === "creator" ? target.creatorId : target.opponentId,
              amount: target.betAmount * 2,
              type: "bet_win",
            },
          ];

    for (const payout of payouts) {
      await tx.user.update({
        where: { id: payout.userId },
        data: { credits: { increment: payout.amount } },
      });
      await tx.transaction.create({
        data: {
          userId: payout.userId,
          type: payout.type,
          amount: payout.amount,
          note: `Admin resolved room ${target.id}`,
        },
      });
    }

    return tx.room.update({
      where: { id },
      data: {
        status: "completed",
        winnerId:
          outcome === "draw" ? null : outcome === "creator" ? target.creatorId : target.opponentId,
      },
    });
  }).catch((error) => (error as Error).message);

  if (typeof room === "string") {
    return jsonError("Room cannot be resolved.", 400);
  }

  return Response.json({ room });
}
