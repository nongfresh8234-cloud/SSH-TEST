import { jsonError, requireUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function POST(_request: Request, context: RouteContext<"/api/rooms/[id]/cancel">) {
  const user = await requireUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await context.params;

  const room = await prisma.$transaction(async (tx) => {
    const target = await tx.room.findUnique({ where: { id } });
    if (!target || target.creatorId !== user.id || target.status !== "waiting") {
      throw new Error("CANNOT_CANCEL");
    }

    await tx.user.update({
      where: { id: user.id },
      data: { credits: { increment: target.betAmount } },
    });
    await tx.transaction.create({
      data: {
        userId: user.id,
        type: "bet_refund",
        amount: target.betAmount,
        note: `Cancelled room ${target.id}`,
      },
    });

    return tx.room.update({ where: { id }, data: { status: "cancelled" } });
  }).catch((error) => (error as Error).message);

  if (typeof room === "string") {
    return jsonError("Only waiting rooms you created can be cancelled.", 400);
  }

  return Response.json({ room });
}
