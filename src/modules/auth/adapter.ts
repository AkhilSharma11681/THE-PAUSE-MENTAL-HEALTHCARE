import { PrismaAdapter } from "@auth/prisma-adapter";
import type { PrismaClient, User as PrismaUser, Role } from "@prisma/client";
import type { Adapter, AdapterUser } from "next-auth/adapters";

export interface UserWithRole extends AdapterUser {
  role: Role;
}

function toAdapterUser(user: PrismaUser | null): UserWithRole | null {
  if (!user) return null;
  const { emailVerifiedAt, ...rest } = user;
  return {
    ...rest,
    emailVerified: emailVerifiedAt,
  };
}

export function createCustomPrismaAdapter(prisma: PrismaClient): Adapter {
  const baseAdapter = PrismaAdapter(prisma);

  return {
    ...baseAdapter,

    async createUser(data: AdapterUser) {
      // Rule: Schema Mismatch Overrides
      // 1. Role for new users is always PATIENT (never read from request input)
      // 2. Maps emailVerified to emailVerifiedAt
      // 3. Sets name to the email local-part when no name is given
      // 4. No "image" field is ever written
      const { id, email, name, emailVerified } = data;
      const defaultName = email ? email.split("@")[0] : "User";
      const finalName = name && name.trim().length > 0 ? name.trim() : defaultName;

      const created = await prisma.user.create({
        data: {
          ...(id ? { id } : {}),
          email,
          name: finalName,
          role: "PATIENT",
          emailVerifiedAt: emailVerified ?? null,
        },
      });

      return toAdapterUser(created)!;
    },

    async getUser(id: string) {
      const user = await prisma.user.findUnique({ where: { id } });
      return toAdapterUser(user);
    },

    async getUserByEmail(email: string) {
      const user = await prisma.user.findUnique({ where: { email } });
      return toAdapterUser(user);
    },

    async getUserByAccount(provider_providerAccountId: {
      provider: string;
      providerAccountId: string;
    }) {
      const account = await prisma.account.findUnique({
        where: { provider_providerAccountId },
        include: { user: true },
      });
      return toAdapterUser(account?.user ?? null);
    },

    async updateUser(data: Partial<AdapterUser> & { id: string }) {
      const { id, emailVerified, name, email } = data;
      const updateData: {
        emailVerifiedAt?: Date | null;
        name?: string;
        email?: string;
      } = {};

      if (emailVerified !== undefined) {
        updateData.emailVerifiedAt = emailVerified;
      }
      if (name) {
        updateData.name = name;
      }
      if (email) {
        updateData.email = email;
      }

      const updated = await prisma.user.update({
        where: { id },
        data: updateData,
      });

      return toAdapterUser(updated)!;
    },

    async getSessionAndUser(sessionToken: string) {
      const userAndSession = await prisma.session.findUnique({
        where: { sessionToken },
        include: { user: true },
      });
      if (!userAndSession) return null;
      const { user, ...session } = userAndSession;
      return {
        user: toAdapterUser(user)!,
        session,
      };
    },
  };
}
