import * as React from "react";
import { cn } from "@/lib/utils";
import type { QRStatus, QRType } from "@/types";

type Tone = "neutral" | "navy" | "accent" | "danger" | "warn";

const tones: Record<Tone, string> = {
  neutral: "bg-navy-900/[0.05] text-ink-soft",
  navy: "bg-navy-900 text-white",
  accent: "bg-accent-50 text-accent-700 ring-1 ring-inset ring-accent-100",
  danger: "bg-danger-50 text-danger-600",
  warn: "bg-warn-50 text-warn-600",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium leading-5",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

export function TypeBadge({ type }: { type: QRType }) {
  return type === "dynamic" ? (
    <Badge tone="navy">Dynamic QR</Badge>
  ) : (
    <Badge tone="neutral">Static QR</Badge>
  );
}

export function StatusBadge({ status }: { status: QRStatus }) {
  return status === "active" ? (
    <Badge tone="accent">
      <span className="size-1.5 rounded-full bg-accent-500" />
      Active
    </Badge>
  ) : (
    <Badge tone="warn">
      <span className="size-1.5 rounded-full bg-warn-600" />
      Disabled
    </Badge>
  );
}
