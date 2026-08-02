import { redirect } from "next/navigation";
import { TopBar } from "@/components/app/top-bar";
import { getCurrentMembership } from "@/lib/data/session";

// Every page in this group reads the session cookie and per-organization data.
// None of it may be prerendered at build time or cached across users.
export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const membership = await getCurrentMembership();
  if (!membership) redirect("/login");

  return (
    <div className="min-h-dvh bg-paper text-ink-950">
      <TopBar fullName={membership.fullName} />
      <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
