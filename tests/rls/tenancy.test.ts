import { beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { admin, clientFor, createTestOrg, createTestUser } from "./helpers";

const CLINICAL_TABLES = [
  "patients",
  "encounters",
  "vitals",
  "problems",
  "medications",
  "allergies",
  "appointments",
  "tasks",
] as const;

let orgA: string;
let orgB: string;
let patientA: string;
let userA: SupabaseClient;
let staffA: SupabaseClient;

beforeAll(async () => {
  const stamp = Date.now();
  orgA = await createTestOrg(`Org A ${stamp}`);
  orgB = await createTestOrg(`Org B ${stamp}`);

  await createTestUser(`a-${stamp}@example.test`, orgA, "clinician");
  await createTestUser(`b-${stamp}@example.test`, orgB, "clinician");
  await createTestUser(`s-${stamp}@example.test`, orgA, "staff");

  userA = await clientFor(`a-${stamp}@example.test`);
  staffA = await clientFor(`s-${stamp}@example.test`);

  const seeded = await admin
    .from("patients")
    .insert([
      {
        org_id: orgA,
        mrn: "A-0001",
        first_name: "Testpatient",
        last_name: "Alpha",
        dob: "1980-01-01",
      },
      {
        org_id: orgB,
        mrn: "B-0001",
        first_name: "Testpatient",
        last_name: "Beta",
        dob: "1980-01-01",
      },
    ])
    .select("id, org_id");
  if (seeded.error) throw seeded.error;
  patientA = seeded.data.find((p) => p.org_id === orgA)!.id;
});

describe("cross-tenant isolation", () => {
  it("a member of org A sees only org A patients", async () => {
    const { data, error } = await userA.from("patients").select("id, org_id");
    expect(error).toBeNull();
    expect(data!.length).toBeGreaterThan(0);
    expect(data!.every((row) => row.org_id === orgA)).toBe(true);
  });

  it("a member of org A cannot read any org B row in any clinical table", async () => {
    for (const table of CLINICAL_TABLES) {
      const { data, error } = await userA
        .from(table)
        .select("org_id")
        .eq("org_id", orgB);
      expect(error, `${table} errored`).toBeNull();
      expect(data, `${table} leaked rows`).toEqual([]);
    }
  });

  it("a member of org A cannot insert into org B", async () => {
    const { error } = await userA.from("patients").insert({
      org_id: orgB,
      mrn: "X-0001",
      first_name: "Should",
      last_name: "Fail",
      dob: "1990-01-01",
    });
    expect(error).not.toBeNull();
    expect(error!.message.toLowerCase()).toContain("row-level security");
  });

  it("a member of org A cannot update an org B patient", async () => {
    const { data, error } = await userA
      .from("patients")
      .update({ last_name: "Hacked" })
      .eq("org_id", orgB)
      .select("id");
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("an anonymous client reads nothing", async () => {
    const { createClient } = await import("@supabase/supabase-js");
    const anon = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    const { data } = await anon.from("patients").select("id");
    expect(data).toEqual([]);
  });
});

describe("role enforcement", () => {
  it("staff may read encounters", async () => {
    const { error } = await staffA.from("encounters").select("id");
    expect(error).toBeNull();
  });

  it("staff may not author an encounter", async () => {
    const { error } = await staffA.from("encounters").insert({
      org_id: orgA,
      patient_id: patientA,
      chief_complaint: "unauthorized",
    });
    expect(error).not.toBeNull();
  });
});

describe("audit log", () => {
  it("cannot be updated by anyone", async () => {
    const inserted = await admin
      .from("audit_log")
      .insert({ org_id: orgA, action: "test", table_name: "patients" })
      .select("id")
      .single();
    if (inserted.error) throw inserted.error;

    const { data, error } = await userA
      .from("audit_log")
      .update({ action: "tampered" })
      .eq("id", inserted.data.id)
      .select("id");
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });
});
