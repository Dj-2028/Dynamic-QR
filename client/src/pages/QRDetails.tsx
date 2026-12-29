import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  ExternalLink, 
  Edit3, 
  BarChart3, 
  Power, 
  Trash2, 
  Calendar, 
  Clock, 
  Copy, 
  Check 
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TypeBadge, StatusBadge } from "@/components/ui/badge";
import { QRPreview } from "@/components/qr/QRPreview";
import { QRDownloadButtons, DownloadHint } from "@/components/qr/QRDownloadButtons";
import { EditDestinationDialog } from "@/components/qr/EditDestinationDialog";
import { ConfirmDialog } from "@/components/qr/ConfirmDialog";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useQR, useDeleteQR, useSetQRStatus } from "@/hooks/useQR";
import { formatDateTime, formatNumber, timeAgo } from "@/lib/format";
import { useDocumentTitle } from "@/hooks/useUtils";

export function QRDetailsPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: qr, isLoading, error, refetch } = useQR(id);

  useDocumentTitle(qr?.name ?? "QR Details");

  const deleteMutation = useDeleteQR();
  const statusMutation = useSetQRStatus(id);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (error) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <Link to="/qr" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" /> Back to QR Codes
        </Link>
        <ErrorState message="This QR code could not be found or you don't have access to it." onRetry={refetch} />
      </div>
    );
  }

  if (isLoading || !qr) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-6 w-32" />
        <div className="grid md:grid-cols-12 gap-8">
          <div className="md:col-span-7 space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
          <div className="md:col-span-5">
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  const isDynamic = qr.type === "dynamic";
  const isActive = qr.status === "active";

  const handleCopyLink = async () => {
    if (qr.redirectUrl) {
      await navigator.clipboard.writeText(qr.redirectUrl);
      setCopied(true);
      toast.success("Redirect link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleToggleStatus = async () => {
    try {
      await statusMutation.mutateAsync(isActive ? "disabled" : "active");
      toast.success(isActive ? "QR disabled." : "QR enabled.");
      setStatusOpen(false);
    } catch {
      toast.error("Failed to update QR status.");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(qr.id);
      toast.success("QR code deleted.");
      navigate("/qr");
    } catch {
      toast.error("Failed to delete QR code.");
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top back navigation */}
      <div>
        <Link
          to="/qr"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to QR Codes</span>
        </Link>
      </div>

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-line pb-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">{qr.name}</h1>
            <TypeBadge type={qr.type} />
            {isDynamic && <StatusBadge status={qr.status} />}
          </div>
          {qr.description && (
            <p className="text-sm text-muted max-w-xl">{qr.description}</p>
          )}
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          {isDynamic && (
            <Button asChild variant="secondary" size="sm">
              <Link to={`/qr/${qr.id}/analytics`}>
                <BarChart3 className="size-4 mr-1.5 text-accent-600" />
                <span>Analytics</span>
              </Link>
            </Button>
          )}
          {isDynamic && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setStatusOpen(true)}
              id="qr-details-toggle-status"
            >
              <Power className="size-4 mr-1.5 text-muted" />
              <span>{isActive ? "Disable" : "Enable"}</span>
            </Button>
          )}
          <Button
            variant="danger-ghost"
            size="sm"
            onClick={() => setDeleteOpen(true)}
            id="qr-details-delete"
          >
            <Trash2 className="size-4 mr-1.5" />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      {/* Main Grid: Left Details & Controls, Right QR & Downloads */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Destination Card */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
                Current destination
              </h2>
              {isDynamic && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setEditOpen(true)}
                  id="qr-edit-destination-btn"
                >
                  <Edit3 className="size-3.5 mr-1.5" />
                  <span>Edit destination</span>
                </Button>
              )}
            </div>

            <div className="flex items-center justify-between rounded-xl border border-line bg-canvas p-3.5">
              <span className="font-mono text-sm text-ink truncate pr-3 select-all">
                {qr.destinationUrl}
              </span>
              <a
                href={qr.destinationUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink transition-colors shrink-0"
                title="Open destination URL"
              >
                <ExternalLink className="size-4" />
              </a>
            </div>

            {!isDynamic && (
              <p className="text-[12.5px] text-muted leading-relaxed">
                This is a Static QR code. The destination is stored directly inside the code image and cannot be changed.
              </p>
            )}
          </div>

          {/* Dynamic QR Redirect Link Details */}
          {isDynamic && qr.redirectUrl && (
            <div className="card p-6 space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
                Permanent Redirect Link
              </h2>
              <p className="text-[13px] text-muted">
                Scanners are routed through this link before reaching your destination.
              </p>
              <div className="flex items-center justify-between rounded-xl border border-line bg-canvas p-3.5">
                <span className="font-mono text-sm text-navy-800 truncate pr-3 select-all">
                  {qr.redirectUrl}
                </span>
                <button
                  onClick={handleCopyLink}
                  className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink transition-colors shrink-0"
                  title="Copy redirect link"
                >
                  {copied ? <Check className="size-4 text-accent-600" /> : <Copy className="size-4" />}
                </button>
              </div>
            </div>
          )}

          {/* Scan summary widget */}
          {isDynamic && (
            <div className="card p-6 flex items-center justify-between">
              <div>
                <span className="text-[12px] font-semibold uppercase tracking-wider text-muted">
                  Scan Activity
                </span>
                <div className="mt-1 text-2xl font-bold text-ink tabular-nums">
                  {formatNumber(qr.scanCount)}{" "}
                  <span className="text-sm font-normal text-muted">total scans</span>
                </div>
              </div>
              <Button asChild variant="secondary" size="sm">
                <Link to={`/qr/${qr.id}/analytics`}>View Analytics</Link>
              </Button>
            </div>
          )}

          {/* Metadata Card */}
          <div className="card p-6 divide-y divide-line text-sm">
            <div className="flex items-center justify-between py-2.5 first:pt-0">
              <span className="text-muted flex items-center gap-1.5">
                <Calendar className="size-4" /> Created
              </span>
              <span className="font-medium text-ink">{formatDateTime(qr.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between py-2.5 last:pb-0">
              <span className="text-muted flex items-center gap-1.5">
                <Clock className="size-4" /> Last updated
              </span>
              <span className="font-medium text-ink">{timeAgo(qr.updatedAt)}</span>
            </div>
          </div>
        </div>

        {/* Right Column: QR Image & Downloads */}
        <div className="lg:col-span-5 sticky top-24 space-y-4">
          <div className="card p-6 space-y-5">
            <div className="max-w-[280px] mx-auto">
              <QRPreview
                content={qr.qrContent}
                dimmed={qr.status === "disabled"}
                className="shadow-xs"
              />
            </div>

            <div className="space-y-2">
              <QRDownloadButtons content={qr.qrContent} name={qr.name} />
              <div className="text-center pt-1">
                <DownloadHint />
              </div>
            </div>

            {qr.status === "disabled" && (
              <div className="rounded-xl border border-warn-600/20 bg-warn-50 p-3 text-center text-[13px] font-medium text-warn-600">
                This QR code is currently disabled. Scanners will see an inactive notice.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Destination Dialog */}
      <EditDestinationDialog qr={qr} open={editOpen} onOpenChange={setEditOpen} />

      {/* Disable / Enable Confirmation Dialog (Per copy spec §11) */}
      <ConfirmDialog
        id="confirm-toggle-status"
        open={statusOpen}
        onOpenChange={setStatusOpen}
        title={isActive ? "Disable this QR?" : "Enable this QR?"}
        description={
          isActive
            ? "People scanning this QR will no longer be redirected to its destination until you enable it again."
            : "People scanning this QR will resume being redirected to its current destination."
        }
        confirmLabel={isActive ? "Disable QR" : "Enable QR"}
        onConfirm={handleToggleStatus}
        loading={statusMutation.isPending}
        destructive={isActive}
      />

      {/* Delete Confirmation Dialog (Per copy spec §10) */}
      <ConfirmDialog
        id="confirm-delete-qr"
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this QR code?"
        description="This action cannot be undone. Any existing printed copies of this Dynamic QR will stop working."
        confirmLabel="Delete QR"
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
        destructive={true}
      />
    </div>
  );
}
