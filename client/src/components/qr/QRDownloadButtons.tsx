import { useState } from "react";
import { Download, FileCode2, ImageDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadPng, downloadSvg } from "@/lib/qr";
import { cn } from "@/lib/utils";

interface Props {
  content: string;
  name: string;
  className?: string;
  size?: "sm" | "md";
}

export function QRDownloadButtons({ content, name, className, size = "md" }: Props) {
  const [busy, setBusy] = useState<"png" | "svg" | null>(null);

  const run = async (kind: "png" | "svg") => {
    setBusy(kind);
    try {
      await (kind === "png" ? downloadPng(content, name) : downloadSvg(content, name));
      toast.success(`${kind.toUpperCase()} downloaded`);
    } catch {
      toast.error("Download failed. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className={cn("grid grid-cols-2 gap-2", className)}>
      <Button id="download-png" variant="primary" size={size} loading={busy === "png"} onClick={() => run("png")}>
        {busy !== "png" && <ImageDown />} PNG
      </Button>
      <Button id="download-svg" variant="secondary" size={size} loading={busy === "svg"} onClick={() => run("svg")}>
        {busy !== "svg" && <FileCode2 />} SVG
      </Button>
    </div>
  );
}

export function DownloadHint() {
  return (
    <p className="flex items-center gap-1.5 text-[12px] text-subtle">
      <Download className="size-3.5" /> PNG for digital · SVG for print
    </p>
  );
}
