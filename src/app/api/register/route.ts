import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { jsonError } from "@/lib/api";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    username?: string;
    password?: string;
    confirmPassword?: string;
  };

  const username = body.username?.trim().toLowerCase();
  const password = body.password ?? "";

  if (!username || username.length < 3) {
    return jsonError("Username must be at least 3 characters.");
  }
  if (password.length < 6) {
    return jsonError("Password must be at least 6 characters.");
  }
  if (password !== body.confirmPassword) {
    return jsonError("Passwords do not match.");
  }

  const exists = await prisma.user.findUnique({ where: { username } });
  if (exists) {
    return jsonError("Username is already taken.", 409);
  }

  const user = await prisma.user.create({
    data: {
      username,
      password: await bcrypt.hash(password, 10),
    },
    select: { id: true, username: true },
  });

  return Response.json({ user });
}
