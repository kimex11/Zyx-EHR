import { Card } from "@/components/ui/card";

export const metadata = { title: "Coming soon" };

export default function ComingSoonPage() {
  return (
    <Card className="mx-auto max-w-lg text-center">
      <h1 className="font-[family-name:var(--font-display)] text-xl font-semibold">
        Coming soon
      </h1>
      <p className="mt-2 text-sm text-ink-950/70">
        This module is planned but not built yet.
      </p>
    </Card>
  );
}
