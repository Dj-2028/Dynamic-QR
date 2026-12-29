import { Link } from "react-router-dom";
import { 
  Plus, 
  QrCode, 
  RefreshCw, 
  ScanLine, 
  Activity, 
  ArrowRight, 
  Laptop, 
  Smartphone, 
  Tablet, 
  HelpCircle 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { QRCard } from "@/components/qr/QRCard";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { useQRList, useQRStats } from "@/hooks/useQR";
import { formatNumber, greeting, timeAgo } from "@/lib/format";
import { useDocumentTitle } from "@/hooks/useUtils";

function DeviceIcon({ type }: { type: string }) {
  if (type === "mobile") return <Smartphone className="size-3.5" />;
  if (type === "tablet") return <Tablet className="size-3.5" />;
  if (type === "desktop") return <Laptop className="size-3.5" />;
  return <HelpCircle className="size-3.5" />;
}

export function DashboardPage() {
  useDocumentTitle("Dashboard");
  const { data: stats, isLoading: statsLoading, error: statsError, refetch: refetchStats } = useQRStats();
  const { data: recentList, isLoading: listLoading, error: listError } = useQRList({ limit: 4 });

  const isLoading = statsLoading || listLoading;

  if (statsError || listError) {
    return <ErrorState message="Could not load your dashboard stats." onRetry={refetchStats} />;
  }

  const hasQRs = (stats?.total ?? 0) > 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            {greeting()}
          </h1>
          <p className="mt-1 text-[14.5px] text-muted">
            Manage your QR codes and keep every destination up to date.
          </p>
        </div>
        <Button asChild variant="primary" size="md" className="shadow-xs" id="dashboard-create-qr">
          <Link to="/qr/new">
            <Plus className="size-4" />
            <span>Create QR</span>
          </Link>
        </Button>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-5 space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
            </div>
          ))
        ) : (
          <>
            <div className="card p-5">
              <div className="flex items-center justify-between text-muted text-[13px] font-medium">
                <span>Total QR Codes</span>
                <QrCode className="size-4 text-ink-soft" />
              </div>
              <div className="mt-2 text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                {formatNumber(stats?.total ?? 0)}
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between text-muted text-[13px] font-medium">
                <span>Dynamic QR Codes</span>
                <RefreshCw className="size-4 text-accent-600" />
              </div>
              <div className="mt-2 text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                {formatNumber(stats?.dynamic ?? 0)}
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between text-muted text-[13px] font-medium">
                <span>Total Scans</span>
                <ScanLine className="size-4 text-accent-600" />
              </div>
              <div className="mt-2 text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                {formatNumber(stats?.totalScans ?? 0)}
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between text-muted text-[13px] font-medium">
                <span>Active QR Codes</span>
                <Activity className="size-4 text-accent-600" />
              </div>
              <div className="mt-2 text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                {formatNumber(stats?.active ?? 0)}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Recent QR Codes & Recent Scans */}
      {!hasQRs && !isLoading ? (
        <div className="card p-8">
          <EmptyState
            icon={<QrCode />}
            title="Create your first QR"
            description="Your QR codes will appear here after you create them."
            action={
              <Button asChild variant="primary">
                <Link to="/qr/new">
                  <Plus className="size-4" />
                  <span>Create QR</span>
                </Link>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Recent QR Cards */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">Recent QR Codes</h2>
              <Link
                to="/qr"
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-soft hover:text-ink"
              >
                <span>View all</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {isLoading ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-40 rounded-2xl" />
                ))}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {recentList?.items.map((qr) => (
                  <QRCard key={qr.id} qr={qr} />
                ))}
              </div>
            )}
          </div>

          {/* Recent Scans Activity Feed */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-lg font-bold text-ink">Recent Scans</h2>
            <div className="card p-4 min-h-[300px]">
              {isLoading ? (
                <div className="space-y-3 py-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full rounded-xl" />
                  ))}
                </div>
              ) : !stats?.recentScans || stats.recentScans.length === 0 ? (
                <EmptyState
                  icon={<ScanLine />}
                  title="No scans yet"
                  description="Share your QR code and scan activity will appear here."
                  className="py-10"
                />
              ) : (
                <div className="divide-y divide-line">
                  {stats.recentScans.map((scan) => (
                    <div key={scan.id} className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between text-[13px]">
                      <div className="min-w-0 pr-2">
                        <p className="font-medium text-ink truncate">{scan.qrName}</p>
                        <div className="flex items-center gap-2 text-muted text-[11.5px] mt-0.5">
                          <span className="flex items-center gap-1 capitalize">
                            <DeviceIcon type={scan.deviceType} />
                            {scan.deviceType}
                          </span>
                          <span>·</span>
                          <span>{scan.browser}</span>
                        </div>
                      </div>
                      <span className="text-subtle text-[11.5px] shrink-0 font-medium">
                        {timeAgo(scan.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
