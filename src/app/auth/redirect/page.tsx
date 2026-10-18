import { connection } from "next/server";
import { auth } from "@/lib/auth";
import { getRoleRedirectPath } from "@/modules/auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export const instant = false;

export default async function AuthRedirectPage() {
  await connection();
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const destination = getRoleRedirectPath(session.user.role);
  redirect(destination);
}
