import { jsonError, requireUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: { credits: true, username: true, role: true },
  });

  return Response.json(account);
}
