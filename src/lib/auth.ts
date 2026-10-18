import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import { Resend as ResendClient } from "resend";
import { db } from "@/lib/db";
import { createCustomPrismaAdapter } from "@/modules/auth/adapter";
import type { Role } from "@prisma/client";
import { headers } from "next/headers";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: createCustomPrismaAdapter(db),
  session: {
    strategy: "database",
    maxAge: 7 * 24 * 60 * 60, // 7 days
    updateAge: 24 * 60 * 60, // 1 day
  },
  providers: [
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from: process.env.AUTH_EMAIL_FROM,
      maxAge: 15 * 60, // 15 minutes link expiry
      async sendVerificationRequest({ identifier: to, url }) {
        const apiKey = process.env.RESEND_API_KEY;
        const from = process.env.AUTH_EMAIL_FROM;
        const isDev = process.env.NODE_ENV === "development";

        if (!apiKey || !from) {
          if (isDev) {
            console.log(`[AUTH DEV] Magic link for ${to}: ${url}`);
            return;
          }
          if (!apiKey) {
            throw new Error("Missing process.env.RESEND_API_KEY in production environment.");
          }
          throw new Error("Missing process.env.AUTH_EMAIL_FROM in production environment.");
        }

        const resend = new ResendClient(apiKey);
        // Plain text, no marketing, no tracking
        const text = `Sign in to THE PAUSE\n\nClick the link below to sign in. The link works for 15 minutes:\n${url}\n\nIf you did not request this link, you can safely ignore this email.`;

        const { error } = await resend.emails.send({
          from,
          to,
          subject: "Sign in to THE PAUSE",
          text,
        });

        if (error) {
          throw new Error(`Failed to send verification email: ${error.message}`);
        }
      },
    }),
  ],
  pages: {
    signIn: "/login",
    verifyRequest: "/login/check-email",
    error: "/login/error",
  },
  callbacks: {
    async signIn({ user }) {
      const email = user?.email?.trim().toLowerCase();
      if (!email) {
        return false;
      }

      const dbUser = await db.user.findUnique({
        where: { email },
        select: { isActive: true, deletedAt: true },
      });

      if (!dbUser) {
        return true;
      }

      if (!dbUser.isActive || dbUser.deletedAt !== null) {
        return false;
      }

      return true;
    },

    async session({ session, user }) {
      // Expose user.id and user.role only
      const userWithRole = user as { id: string; role: Role };
      return {
        ...session,
        user: {
          id: userWithRole.id,
          role: userWithRole.role,
        },
      };
    },

    async redirect({ url, baseUrl }) {
      // Allow relative paths
      if (url.startsWith("/")) {
        if (url === "/") {
          return `${baseUrl}/auth/redirect`;
        }
        return `${baseUrl}${url}`;
      }
      try {
        const parsedUrl = new URL(url);
        if (parsedUrl.origin === baseUrl) {
          // If redirecting to root, dispatch based on user role
          if (parsedUrl.pathname === "/" || parsedUrl.pathname === "") {
            return `${baseUrl}/auth/redirect`;
          }
          return url;
        }
      } catch {
        // Invalid URL fallback
      }
      return `${baseUrl}/auth/redirect`;
    },
  },
  events: {
    async signIn({ user }) {
      if (user?.id) {
        try {
          let ip: string | null = null;
          let userAgent: string | null = null;
          try {
            const h = await headers();
            const forwarded = h.get("x-forwarded-for");
            ip = forwarded ? forwarded.split(",")[0].trim() : (h.get("x-real-ip") ?? null);
            userAgent = h.get("user-agent") ?? null;
          } catch {
            // Headers not available in this context
          }

          await db.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
          });

          await db.auditLog.create({
            data: {
              actorUserId: user.id,
              action: "LOGIN",
              entityType: "User",
              entityId: user.id,
              ipAddress: ip,
              userAgent: userAgent,
              metadata: {},
            },
          });
        } catch {
          console.error("Failed to record sign-in audit or update last login.");
        }
      }
    },

    async signOut(message) {
      const userId = "session" in message ? message.session?.userId : null;
      if (userId) {
        try {
          let ip: string | null = null;
          let userAgent: string | null = null;
          try {
            const h = await headers();
            const forwarded = h.get("x-forwarded-for");
            ip = forwarded ? forwarded.split(",")[0].trim() : (h.get("x-real-ip") ?? null);
            userAgent = h.get("user-agent") ?? null;
          } catch {
            // Headers not available in this context
          }

          await db.auditLog.create({
            data: {
              actorUserId: userId,
              action: "LOGOUT",
              entityType: "User",
              entityId: userId,
              ipAddress: ip,
              userAgent: userAgent,
              metadata: {},
            },
          });
        } catch {
          console.error("Failed to record sign-out audit.");
        }
      }
    },
  },
  secret: process.env.AUTH_SECRET,
  trustHost: true,
});
