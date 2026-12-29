import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { 
  ArrowLeft, 
  ScanLine, 
  Smartphone, 
  Globe, 
  Layers
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid
} from "recharts";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { useQR, useQRAnalytics } from "@/hooks/useQR";
import { formatNumber, formatDateTime } from "@/lib/format";
import { useDocumentTitle } from "@/hooks/useUtils";

export function QRAnalyticsPage() {
  const { id = "" } = useParams<{ id: string }>();
  const [days, setDays] = useState(30);

  const { data: qr, isLoading: qrLoading } = useQR(id);
  const { data: analytics, isLoading: analyticsLoading, error, refetch } = useQRAnalytics(id, days);

  useDocumentTitle(qr ? `Analytics — ${qr.name}` : "QR Analytics");

  const isLoading = qrLoading || analyticsLoading;

  if (error) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Link to={`/qr/${id}`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" /> Back to QR Details
        </Link>
        <ErrorState message="Could not load analytics for this QR code." onRetry={refetch} />
      </div>
    );
  }

  const hasScans = (analytics?.totalScans ?? 0) > 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top back navigation */}
      <div>
        <Link
          to={`/qr/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to {qr?.name ?? "QR Details"}</span>
        </Link>
      </div>

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-line pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Scan Analytics
            </h1>
            <span className="rounded-full bg-navy-900/[0.06] px-2.5 py-0.5 text-xs font-semibold text-ink-soft">
              {qr?.name}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">
            Detailed breakdown of engagement, device types, and scan trends.
          </p>
        </div>

        {/* Days selector */}
        <div className="flex items-center rounded-xl border border-line bg-surface p-1 text-[13px] shadow-xs">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`rounded-lg px-3 py-1 font-medium transition-colors ${
                days === d ? "bg-navy-900 text-white shadow-xs" : "text-muted hover:text-ink"
              }`}
            >
              Last {d} days
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : !hasScans ? (
        <div className="card p-12">
          <EmptyState
            icon={<ScanLine className="size-6 text-muted" />}
            title="No scans yet"
            description="Share or display your QR code to start tracking scanner analytics."
            action={
              <Button asChild variant="secondary">
                <Link to={`/qr/${id}`}>View QR Code</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {/* Summary Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="card p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Total All-Time Scans
              </span>
              <div className="mt-2 text-3xl font-bold text-ink tabular-nums">
                {formatNumber(analytics?.totalScans ?? 0)}
              </div>
            </div>

            <div className="card p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Scans In Last {days} Days
              </span>
              <div className="mt-2 text-3xl font-bold text-accent-600 tabular-nums">
                {formatNumber(analytics?.scansInRange ?? 0)}
              </div>
            </div>
          </div>

          {/* Scans Over Time Chart */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">Scans Over Time</h2>
              <span className="text-xs text-muted">Daily distribution</span>
            </div>

            <div className="h-[280px] w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.scansOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scansGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1fb877" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#1fb877" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e8ef" />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "#98a2b3" }}
                    tickFormatter={(val) => {
                      const d = new Date(val);
                      return `${d.getMonth() + 1}/${d.getDate()}`;
                    }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "#98a2b3" }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const item = payload[0].payload as { date: string; scans: number };
                      return (
                        <div className="rounded-xl border border-line bg-surface p-2.5 shadow-lift text-xs">
                          <p className="text-muted">{item.date}</p>
                          <p className="font-bold text-ink text-sm mt-0.5">{item.scans} scans</p>
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="scans"
                    stroke="#1fb877"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#scansGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Breakdown Grids: Devices, Browsers, Operating Systems */}
          <div className="grid md:grid-cols-3 gap-6">
            {/* Devices */}
            <div className="card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Smartphone className="size-4 text-navy-700" />
                <h3 className="text-sm font-bold text-ink">Devices</h3>
              </div>
              <div className="space-y-2 pt-1">
                {analytics?.devices.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <span className="capitalize text-muted">{d.name}</span>
                    <span className="font-semibold text-ink">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Browsers */}
            <div className="card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Globe className="size-4 text-navy-700" />
                <h3 className="text-sm font-bold text-ink">Browsers</h3>
              </div>
              <div className="space-y-2 pt-1">
                {analytics?.browsers.map((b) => (
                  <div key={b.name} className="flex items-center justify-between text-xs">
                    <span className="text-muted truncate max-w-[140px]">{b.name}</span>
                    <span className="font-semibold text-ink">{b.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* OS */}
            <div className="card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Layers className="size-4 text-navy-700" />
                <h3 className="text-sm font-bold text-ink">Operating System</h3>
              </div>
              <div className="space-y-2 pt-1">
                {analytics?.os.map((o) => (
                  <div key={o.name} className="flex items-center justify-between text-xs">
                    <span className="text-muted truncate max-w-[140px]">{o.name}</span>
                    <span className="font-semibold text-ink">{o.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Scans Table */}
          {analytics?.recentScans && analytics.recentScans.length > 0 && (
            <div className="card overflow-hidden">
              <div className="border-b border-line p-4">
                <h3 className="text-sm font-bold text-ink">Recent Scan Log</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-canvas text-muted uppercase tracking-wider text-[11px] border-b border-line">
                    <tr>
                      <th className="py-2.5 px-4">Time</th>
                      <th className="py-2.5 px-4">Device</th>
                      <th className="py-2.5 px-4">Browser</th>
                      <th className="py-2.5 px-4">Operating System</th>
                      <th className="py-2.5 px-4">Referrer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {analytics.recentScans.map((s) => (
                      <tr key={s.id} className="hover:bg-canvas/50">
                        <td className="py-2.5 px-4 font-medium text-ink">
                          {formatDateTime(s.timestamp)}
                        </td>
                        <td className="py-2.5 px-4 capitalize text-muted">{s.deviceType}</td>
                        <td className="py-2.5 px-4 text-muted">{s.browser}</td>
                        <td className="py-2.5 px-4 text-muted">{s.os}</td>
                        <td className="py-2.5 px-4 text-subtle truncate max-w-[180px]">
                          {s.referrer || "Direct"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
