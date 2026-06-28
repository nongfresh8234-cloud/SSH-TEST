import { jsonError, requireAdmin } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Forbidden", 403);
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      credits: true,
      role: true,
      createdAt: true,
      _count: {
        select: { createdRooms: true, joinedRooms: true, transactions: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return Response.json({ users });
}
