import { connection } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import type { Role } from "@prisma/client";

export interface VerifiedUser {
  id: string;
  email: string;
  role: Role;
}

/**
 * Server function to enforce role-based access.
 * Reads the database session, redirects to /login if missing,
 * and calls notFound() if the role is not allowed.
 */
export async function requireRole(allowedRoles: Role[]): Promise<VerifiedUser> {
  await connection();
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      deletedAt: true,
    },
  });

  if (!user || !user.isActive || user.deletedAt !== null) {
    redirect("/login");
  }

  if (!allowedRoles.includes(user.role)) {
    notFound();
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
  };
}

export function getRoleRedirectPath(role: Role): string {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "CLINICIAN":
      return "/workspace";
    case "PATIENT":
    case "GUARDIAN":
    default:
      return "/dashboard";
  }
}
