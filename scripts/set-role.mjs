#!/usr/bin/env node
import { PrismaClient } from "@prisma/client";

const VALID_ROLES = ["PATIENT", "CLINICIAN", "ADMIN", "GUARDIAN"];

async function main() {
  const args = process.argv.slice(2);
  const isForce = args.includes("--force");
  const nonFlagArgs = args.filter((arg) => !arg.startsWith("--"));

  if (process.env.NODE_ENV === "production" && !isForce) {
    console.error(
      "Error: Refusing to update user role in production without --force flag."
    );
    process.exit(1);
  }

  if (nonFlagArgs.length < 2) {
    console.error("Usage: node scripts/set-role.mjs <email> <ROLE> [--force]");
    console.error(`Allowed roles: ${VALID_ROLES.join(", ")}`);
    process.exit(1);
  }

  const [email, rawRole] = nonFlagArgs;
  const role = rawRole.toUpperCase();

  if (!VALID_ROLES.includes(role)) {
    console.error(
      `Error: Invalid role "${rawRole}". Allowed roles: ${VALID_ROLES.join(", ")}`
    );
    process.exit(1);
  }

  if (!process.env.DATABASE_URL) {
    console.error("Error: DATABASE_URL environment variable is not set.");
    process.exit(1);
  }

  const prisma = new PrismaClient();

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, role: true },
    });

    if (!existingUser) {
      console.error(`Error: User with email "${email}" not found.`);
      process.exit(1);
    }

    const updated = await prisma.user.update({
      where: { email },
      data: { role },
      select: { id: true, email: true, role: true },
    });

    console.log(
      `Successfully updated user ${updated.email} role from ${existingUser.role} to ${updated.role}.`
    );
  } catch (error) {
    console.error("Error updating user role:", error instanceof Error ? error.message : error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
