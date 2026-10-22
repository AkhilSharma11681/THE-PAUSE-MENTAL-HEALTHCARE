import type { Metadata } from "next";
import { requireRole } from "@/modules/auth";
import { AppHeader } from "@/components/shell";
import { getLocale, getDict } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return {
    title: dict.workspace.title,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export const instant = false;
export const prefetch = "force-disabled";

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const clinician = await requireRole(["CLINICIAN"]);
  const locale = await getLocale();

  return (
    <div lang={locale} className="min-h-full flex flex-col flex-1">
      <AppHeader userEmail={clinician.email} />
      {children}
    </div>
  );
}
