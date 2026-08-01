import { Card } from "@/components/ui/card";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createServerSupabase();

  const [{ count: patientCount }, { count: openTasks }, { data: today }] =
    await Promise.all([
      supabase.from("patients").select("id", { count: "exact", head: true }),
      supabase
        .from("tasks")
        .select("id", { count: "exact", head: true })
        .eq("status", "open"),
      supabase
        .from("appointments")
        .select("id, starts_at, patients(first_name, last_name)")
        .order("starts_at")
        .limit(8),
    ]);

  return (
    <>
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
        Dashboard
      </h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-ink-950/70">Patients</p>
          <p className="numeric mt-1 text-3xl font-semibold">
            {patientCount ?? 0}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-ink-950/70">Open tasks</p>
          <p className="numeric mt-1 text-3xl font-semibold">
            {openTasks ?? 0}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-ink-950/70">Appointments today</p>
          <p className="numeric mt-1 text-3xl font-semibold">
            {today?.length ?? 0}
          </p>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="text-sm font-semibold text-ink-950/70">
          Today&apos;s schedule
        </h2>
        <ul className="mt-3 divide-y divide-black/5">
          {(today ?? []).map((appointment) => (
            <li
              key={appointment.id}
              className="flex items-center justify-between py-2 text-sm"
            >
              <span className="numeric text-ink-950/70">
                {new Date(appointment.starts_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <span className="font-medium">
                {appointment.patients?.first_name}{" "}
                {appointment.patients?.last_name}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
