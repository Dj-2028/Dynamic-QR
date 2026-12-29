import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, QrCode, LayoutGrid, List as ListIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QRCard, QRRow } from "@/components/qr/QRCard";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { useQRList } from "@/hooks/useQR";
import { useDebounce, useDocumentTitle } from "@/hooks/useUtils";
import type { QRType } from "@/types";
import { cn } from "@/lib/utils";

export function QRListPage() {
  useDocumentTitle("My QR Codes");
  const [search, setSearch] = useState("");
  const [type, setType] = useState<QRType | undefined>(undefined);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, error, refetch } = useQRList({
    search: debouncedSearch || undefined,
    type,
    page,
    limit: 18,
  });

  const hasItems = (data?.items?.length ?? 0) > 0;
  const isFiltering = !!search || !!type;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">QR Codes</h1>
          <p className="mt-1 text-[14.5px] text-muted">
            Search, filter, and manage all your static and dynamic QR codes.
          </p>
        </div>
        <Button asChild variant="primary" size="md" id="qrlist-create-qr">
          <Link to="/qr/new">
            <Plus className="size-4" />
            <span>Create QR</span>
          </Link>
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-subtle" />
          <Input
            id="qr-search-input"
            type="search"
            placeholder="Search by name or URL..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9.5 h-10"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          {/* Type Filter Buttons */}
          <div className="flex items-center rounded-xl border border-line bg-canvas p-1 text-[13px]">
            <button
              onClick={() => {
                setType(undefined);
                setPage(1);
              }}
              className={cn(
                "rounded-lg px-3 py-1 font-medium transition-colors",
                type === undefined ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink"
              )}
            >
              All
            </button>
            <button
              onClick={() => {
                setType("dynamic");
                setPage(1);
              }}
              className={cn(
                "rounded-lg px-3 py-1 font-medium transition-colors",
                type === "dynamic" ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink"
              )}
            >
              Dynamic
            </button>
            <button
              onClick={() => {
                setType("static");
                setPage(1);
              }}
              className={cn(
                "rounded-lg px-3 py-1 font-medium transition-colors",
                type === "static" ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink"
              )}
            >
              Static
            </button>
          </div>

          {/* View Mode Toggle */}
          <div className="hidden sm:flex items-center rounded-xl border border-line bg-canvas p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "rounded-lg p-1.5 transition-colors",
                viewMode === "grid" ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink"
              )}
              title="Grid view"
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={cn(
                "rounded-lg p-1.5 transition-colors",
                viewMode === "table" ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink"
              )}
              title="Table view"
            >
              <ListIcon className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {error ? (
        <ErrorState message="Could not load your QR codes." onRetry={refetch} />
      ) : isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : !hasItems ? (
        <div className="card p-12">
          {isFiltering ? (
            <EmptyState
              icon={<Search />}
              title="No matching QR codes"
              description="Try adjusting your search terms or filters."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch("");
                    setType(undefined);
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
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
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.items.map((qr) => (
            <QRCard key={qr.id} qr={qr} />
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-[12px] font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-3 pl-5 pr-3">QR Code</th>
                  <th className="hidden px-3 py-3 md:table-cell">Type</th>
                  <th className="hidden px-3 py-3 sm:table-cell">Status</th>
                  <th className="px-3 py-3 text-right">Total Scans</th>
                  <th className="hidden px-3 py-3 text-right lg:table-cell">Created</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.items.map((qr) => (
                  <QRRow key={qr.id} qr={qr} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination if multiple pages */}
      {(data?.totalPages ?? 1) > 1 && (
        <div className="flex items-center justify-between border-t border-line pt-4">
          <p className="text-sm text-muted">
            Page {data?.page} of {data?.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= (data?.totalPages ?? 1)}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
