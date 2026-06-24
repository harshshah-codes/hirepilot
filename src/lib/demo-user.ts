import { prisma } from "@/lib/prisma";

export async function getDemoUserId(): Promise<string> {
  const user = await prisma.user.findUnique({ where: { email: "demo@hirepilot.dev" } });
  if (user) return user.id;
  const created = await prisma.user.create({
    data: { email: "demo@hirepilot.dev", name: "Demo User" },
  });
  return created.id;
}
