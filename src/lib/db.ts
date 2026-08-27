import { PrismaClient } from "@/generated/prisma";

// Next's dev server hot-reloads modules, which would otherwise open a new pool
// on every edit. Stash the client on globalThis in development.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
