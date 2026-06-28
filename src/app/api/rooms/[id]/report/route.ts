import { jsonError, requireUser } from "@/lib/api";
import { resolveRoomReport, type PlayerReport } from "@/lib/betting";
import { prisma } from "@/lib/prisma";

const validReports = new Set<PlayerReport>(["win", "lose", "draw"]);

export async function POST(request: Request, context: RouteContext<"/api/rooms/[id]/report">) {
  const user = await requireUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await context.params;
  const { report } = (await request.json()) as { report?: PlayerReport };
  if (!report || !validReports.has(report)) {
    return jsonError("Report must be win, lose, or draw.");
  }

  const room = await prisma.$transaction(async (tx) => {
    const target = await tx.room.findUnique({ where: { id } });
    if (!target || !target.opponentId) {
      throw new Error("ROOM_NOT_MATCHED");
    }
    if (target.creatorId !== user.id && target.opponentId !== user.id) {
      throw new Error("FORBIDDEN");
    }
    if (!["matched", "playing", "reporting"].includes(target.status)) {
      throw new Error("CLOSED");
    }

    const data =
      target.creatorId === user.id
        ? { creatorReport: report, status: "reporting" }
        : { opponentReport: report, status: "reporting" };

    const updated = await tx.room.update({ where: { id }, data });

    if (updated.creatorReport && updated.opponentReport) {
      const resolution = resolveRoomReport({
        betAmount: updated.betAmount,
        creatorReport: updated.creatorReport as PlayerReport,
        opponentReport: updated.opponentReport as PlayerReport,
        creatorId: updated.creatorId,
        opponentId: updated.opponentId!,
      });

      for (const payout of resolution.payouts) {
        await tx.user.update({
          where: { id: payout.userId },
          data: { credits: { increment: payout.amount } },
        });
        await tx.transaction.create({
          data: {
            userId: payout.userId,
            type: payout.type,
            amount: payout.amount,
            note: `Room ${updated.id} settled`,
          },
        });
      }

      return tx.room.update({
        where: { id },
        data: {
          status: resolution.status,
          winnerId: resolution.winnerId,
        },
      });
    }

    return updated;
  }).catch((error) => {
    return (error as Error).message;
  });

  if (typeof room === "string") {
    return jsonError("Unable to report this room.", 400);
  }

  return Response.json({ room });
}
