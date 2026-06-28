import { jsonError, requireUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const [rooms, transactions] = await Promise.all([
    prisma.room.findMany({
      where: {
        OR: [{ creatorId: user.id }, { opponentId: user.id }],
      },
      include: {
        creator: { select: { username: true } },
        opponent: { select: { username: true } },
        winner: { select: { username: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.transaction.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return Response.json({ rooms, transactions });
}
