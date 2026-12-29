import { Link2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { QRType } from "@/types";

const OPTIONS: { value: QRType; title: string; body: string; icon: typeof Link2 }[] = [
  {
    value: "dynamic",
    title: "Dynamic QR",
    body: "The QR stays the same while you can change its destination anytime.",
    icon: RefreshCw,
  },
  {
    value: "static",
    title: "Static QR",
    body: "The destination is stored directly inside the QR. It cannot be changed later.",
    icon: Link2,
  },
];

interface QRTypeSelectorProps {
  value: QRType;
  onChange: (value: QRType) => void;
}

export function QRTypeSelector({ value, onChange }: QRTypeSelectorProps) {
  return (
    <div role="radiogroup" aria-label="QR type" className="grid gap-3 sm:grid-cols-2">
      {OPTIONS.map((opt) => {
        const selected = value === opt.value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            id={`qr-type-${opt.value}`}
            onClick={() => onChange(opt.value)}
            className={cn(
              "group relative flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-200",
              selected
                ? "border-navy-900 bg-surface shadow-[0_0_0_3px_rgb(11_20_36/0.06)]"
                : "border-line bg-surface hover:border-line-strong hover:bg-canvas/60"
            )}
          >
            <div className="flex w-full items-center justify-between">
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-xl transition-colors",
                  selected ? "bg-navy-900 text-white" : "bg-navy-900/[0.05] text-ink-soft"
                )}
              >
                <Icon className="size-[18px]" />
              </span>
              <span
                className={cn(
                  "grid size-[18px] place-items-center rounded-full border-[1.5px] transition-colors",
                  selected ? "border-navy-900" : "border-line-strong"
                )}
              >
                <span
                  className={cn(
                    "size-2 rounded-full bg-navy-900 transition-transform duration-200",
                    selected ? "scale-100" : "scale-0"
                  )}
                />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[14px] font-semibold">
                {opt.title}
                {opt.value === "dynamic" && (
                  <span className="rounded-full bg-accent-50 px-2 py-px text-[11px] font-medium text-accent-700">
                    Recommended
                  </span>
                )}
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">{opt.body}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
