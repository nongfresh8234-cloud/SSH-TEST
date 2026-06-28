import { jsonError, requireAdmin } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Forbidden", 403);
  }

  const [users, rooms, disputedRooms, creditTotal, transactions] = await Promise.all([
    prisma.user.count(),
    prisma.room.count(),
    prisma.room.count({ where: { status: "disputed" } }),
    prisma.user.aggregate({ _sum: { credits: true } }),
    prisma.transaction.count(),
  ]);

  return Response.json({
    users,
    rooms,
    disputedRooms,
    creditTotal: creditTotal._sum.credits ?? 0,
    transactions,
  });
}
