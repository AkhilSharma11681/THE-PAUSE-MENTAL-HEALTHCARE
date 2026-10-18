import type { Metadata } from "next";
import { requireRole } from "@/modules/auth";
import { AppHeader } from "@/components/shell";

export const metadata: Metadata = {
  title: "Admin — THE PAUSE",
  robots: {
    index: false,
    follow: false,
  },
};

export const instant = false;
export const prefetch = "force-disabled";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole(["ADMIN"]);

  return (
    <div className="min-h-full flex flex-col flex-1">
      <AppHeader userEmail={user.email} />
      {children}
    </div>
  );
}
