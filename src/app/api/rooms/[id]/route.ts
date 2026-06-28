import { jsonError, requireUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, context: RouteContext<"/api/rooms/[id]">) {
  const user = await requireUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await context.params;
  const room = await prisma.room.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, username: true } },
      opponent: { select: { id: true, username: true } },
      winner: { select: { id: true, username: true } },
    },
  });

  if (!room) {
    return jsonError("Room not found.", 404);
  }

  return Response.json({ room });
}
