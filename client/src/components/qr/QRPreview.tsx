import { useEffect, useState } from "react";
import { QrCode } from "lucide-react";
import { generateQRSvg } from "@/lib/qr";
import { cn } from "@/lib/utils";

interface QRPreviewProps {
  /** Exact string to encode. Empty/undefined renders a placeholder. */
  content?: string | null;
  className?: string;
  /** Muted overlay, e.g. for disabled QRs. */
  dimmed?: boolean;
  placeholder?: string;
  scanning?: boolean;
}

export function QRPreview({ content, className, dimmed, placeholder, scanning }: QRPreviewProps) {
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!content) {
      setSvg(null);
      return;
    }
    generateQRSvg(content)
      .then((s) => !cancelled && setSvg(s))
      .catch(() => !cancelled && setSvg(null));
    return () => {
      cancelled = true;
    };
  }, [content]);

  return (
    <div
      className={cn(
        "relative aspect-square w-full overflow-hidden rounded-2xl border border-line bg-white",
        className
      )}
    >
      {svg ? (
        <div
          key={content}
          role="img"
          aria-label={`QR code for ${content}`}
          className={cn(
            "size-full animate-fade-in transition-opacity [&>svg]:size-full",
            dimmed && "opacity-25 grayscale"
          )}
          // SVG is produced locally by the qrcode library from a validated string.
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="grid size-full place-items-center p-8 text-center">
          <div className="flex flex-col items-center gap-3 text-subtle">
            <div className="grid size-16 place-items-center rounded-2xl border border-dashed border-line-strong">
              <QrCode className="size-7" strokeWidth={1.5} />
            </div>
            <p className="max-w-[200px] text-[13px] leading-relaxed">
              {placeholder ?? "Your QR preview will appear here."}
            </p>
          </div>
        </div>
      )}
      {scanning && svg && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-[8%] h-0.5 rounded-full bg-accent-400 shadow-[0_0_16px_4px_rgb(62_207_142/0.45)] animate-scan"
        />
      )}
    </div>
  );
}
