import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, BarChart3, ScanLine } from "lucide-react";
import { QRPreview } from "./QRPreview";
import { StatusBadge, TypeBadge } from "@/components/ui/badge";
import { formatNumber, prettyUrl, timeAgo } from "@/lib/format";
import type { QRCode } from "@/types";

export function QRCard({ qr }: { qr: QRCode }) {
  return (
    <Link
      to={`/qr/${qr.id}`}
      id={`qr-card-${qr.id}`}
      className="card card-hover group flex flex-col overflow-hidden"
    >
      <div className="flex items-start gap-4 p-4">
        <div className="w-[72px] shrink-0">
          <QRPreview content={qr.qrContent} dimmed={qr.status === "disabled"} className="rounded-xl" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-[14.5px] font-semibold">{qr.name}</h3>
            <ArrowUpRight className="size-4 shrink-0 text-subtle opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </div>
          <p className="mt-0.5 truncate font-mono text-[12px] text-muted">{prettyUrl(qr.destinationUrl)}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <TypeBadge type={qr.type} />
            {qr.type === "dynamic" && <StatusBadge status={qr.status} />}
          </div>
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-line px-4 py-2.5 text-[12.5px] text-muted">
        <span className="flex items-center gap-1.5">
          <ScanLine className="size-3.5" />
          {qr.type === "dynamic" ? `${formatNumber(qr.scanCount)} scans` : "Not tracked"}
        </span>
        <span>{timeAgo(qr.createdAt)}</span>
      </div>
    </Link>
  );
}

export function QRRow({ qr }: { qr: QRCode }) {
  const navigate = useNavigate();
  return (
    <tr
      className="group cursor-pointer border-b border-line last:border-0 transition-colors hover:bg-canvas/70"
      onClick={() => navigate(`/qr/${qr.id}`)}
    >
      <td className="py-3 pl-5 pr-3">
        <div className="flex items-center gap-3">
          <div className="w-10 shrink-0">
            <QRPreview content={qr.qrContent} dimmed={qr.status === "disabled"} className="rounded-lg" />
          </div>
          <div className="min-w-0">
            <Link
              to={`/qr/${qr.id}`}
              className="block truncate text-[14px] font-medium hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {qr.name}
            </Link>
            <p className="truncate font-mono text-[12px] text-muted max-w-[280px]">{prettyUrl(qr.destinationUrl)}</p>
          </div>
        </div>
      </td>
      <td className="hidden px-3 py-3 md:table-cell">
        <TypeBadge type={qr.type} />
      </td>
      <td className="hidden px-3 py-3 sm:table-cell">
        {qr.type === "dynamic" ? <StatusBadge status={qr.status} /> : <span className="text-[13px] text-subtle">—</span>}
      </td>
      <td className="px-3 py-3 text-right tabular-nums text-[13.5px]">
        {qr.type === "dynamic" ? formatNumber(qr.scanCount) : <span className="text-subtle">—</span>}
      </td>
      <td className="hidden px-3 py-3 text-right text-[13px] text-muted lg:table-cell">{timeAgo(qr.createdAt)}</td>
      <td className="py-3 pl-3 pr-5 text-right">
        {qr.type === "dynamic" && (
          <Link
            to={`/qr/${qr.id}/analytics`}
            onClick={(e) => e.stopPropagation()}
            className="inline-grid size-8 place-items-center rounded-lg text-muted transition hover:bg-navy-900/5 hover:text-ink"
            aria-label={`Analytics for ${qr.name}`}
          >
            <BarChart3 className="size-4" />
          </Link>
        )}
      </td>
    </tr>
  );
}
