import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  QrCode, 
  Plus, 
  LogOut, 
  Menu, 
  X,
  User as UserIcon
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/qr", label: "QR Codes", icon: QrCode },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 items-center border-b border-line px-6">
          <Logo to="/dashboard" />
        </div>

        <div className="p-4">
          <Button asChild variant="primary" className="w-full justify-center shadow-sm" id="sidebar-create-qr">
            <Link to="/qr/new">
              <Plus className="size-4" />
              <span>Create QR</span>
            </Link>
          </Button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to || (item.to === "/qr" && location.pathname.startsWith("/qr/") && location.pathname !== "/qr/new");
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-colors",
                  active
                    ? "bg-navy-900 text-white shadow-xs"
                    : "text-ink-soft hover:bg-canvas hover:text-ink"
                )}
              >
                <Icon className={cn("size-4", active ? "text-accent-400" : "text-muted")} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Card & Logout */}
        <div className="border-t border-line p-3">
          <div className="flex items-center justify-between rounded-xl p-2 hover:bg-canvas/80">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy-900/[0.08] text-ink font-semibold text-[13px]">
                {user?.name?.[0]?.toUpperCase() || <UserIcon className="size-4 text-muted" />}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium leading-none text-ink">{user?.name}</p>
                <p className="mt-1 truncate text-[11px] text-muted">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-lg p-1.5 text-muted hover:bg-danger-50 hover:text-danger-600 transition-colors"
              title="Log out"
              id="sidebar-logout"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy-950/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative flex w-4/5 max-w-xs flex-1 flex-col bg-surface p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <Logo to="/dashboard" />
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-muted hover:bg-canvas"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-4">
              <Button asChild variant="primary" className="w-full justify-center" onClick={() => setMobileOpen(false)}>
                <Link to="/qr/new">
                  <Plus className="size-4" />
                  <span>Create QR</span>
                </Link>
              </Button>
            </div>

            <nav className="mt-6 flex-1 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-4 py-3 text-[14px] font-medium transition-colors",
                      active
                        ? "bg-navy-900 text-white"
                        : "text-ink-soft hover:bg-canvas hover:text-ink"
                    )}
                  >
                    <Icon className="size-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="border-t border-line pt-4">
              <div className="mb-3 px-2">
                <p className="text-[13px] font-medium text-ink">{user?.name}</p>
                <p className="text-[11px] text-muted">{user?.email}</p>
              </div>
              <Button
                variant="danger-ghost"
                className="w-full justify-start text-[13px]"
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
              >
                <LogOut className="size-4 mr-2" />
                <span>Log out</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Mobile Header */}
        <header className="flex h-14 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
          <Logo to="/dashboard" />
          <div className="flex items-center gap-2">
            <Button asChild size="sm" variant="primary">
              <Link to="/qr/new">
                <Plus className="size-3.5" />
                <span>New</span>
              </Link>
            </Button>
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-ink-soft hover:bg-canvas"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
