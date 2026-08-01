import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The logo mark is white, so it only reads on dark surfaces. `tone="ink"`
 * selects the recolored variant for light surfaces such as the application
 * shell.
 */
export function Wordmark({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "ink";
}) {
  return (
    <Image
      src={tone === "ink" ? "/brand/logo-ink@2x.png" : "/brand/logo@2x.png"}
      alt="Zyx EHR"
      width={323}
      height={220}
      priority
      className={cn("h-10 w-auto", className)}
    />
  );
}
