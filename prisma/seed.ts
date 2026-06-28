import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

dotenv.config();
const databaseUrl = process.env.DATABASE_URL || "file:dev.db";
const adapter = new PrismaBetterSqlite3({ url: databaseUrl });
const prisma = new PrismaClient({ adapter });

async function upsertUser(username: string, password: string, role: string, credits: number) {
  const hashed = await bcrypt.hash(password, 10);

  return prisma.user.upsert({
    where: { username },
    create: { username, password: hashed, role, credits },
    update: { role, credits },
  });
}

async function main() {
  const admin = await upsertUser("admin", "admin1234", "admin", 5000);
  const player = await upsertUser("player", "player1234", "player", 1000);

  const txCount = await prisma.transaction.count();
  if (txCount === 0) {
    await prisma.transaction.create({
      data: { userId: admin.id, type: "topup", amount: 5000, note: "Seed admin balance" },
    });
    await prisma.transaction.create({
      data: { userId: player.id, type: "topup", amount: 1000, note: "Seed player balance" },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
