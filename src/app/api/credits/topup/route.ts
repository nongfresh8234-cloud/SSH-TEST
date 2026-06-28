import { jsonError, requireUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { amount } = (await request.json()) as { amount?: number };
  const value = Number(amount);

  if (!Number.isFinite(value) || value <= 0 || value > 100000) {
    return jsonError("Top up amount must be between 1 and 100000 credits.");
  }

  const updated = await prisma.$transaction(async (tx) => {
    const account = await tx.user.update({
      where: { id: user.id },
      data: { credits: { increment: value } },
      select: { credits: true },
    });

    await tx.transaction.create({
      data: {
        userId: user.id,
        type: "topup",
        amount: value,
        note: "Manual top up",
      },
    });

    return account;
  });

  return Response.json(updated);
}
