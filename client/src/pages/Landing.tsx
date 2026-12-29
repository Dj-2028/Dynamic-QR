import { Link } from "react-router-dom";
import { 
  ArrowRight, 
  RefreshCw, 
  Link2, 
  BarChart3, 
  Download, 
  CheckCircle2
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { QRPreview } from "@/components/qr/QRPreview";
import { useAuth } from "@/lib/auth";

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col selection:bg-accent-100">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="flex items-center gap-3">
            {user ? (
              <Button asChild variant="primary" size="sm">
                <Link to="/dashboard">Go to Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/login">Sign in</Link>
                </Button>
                <Button asChild variant="primary" size="sm">
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28 border-b border-line">
        <div className="absolute inset-0 grid-bg -z-10 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1 text-[13px] font-medium text-ink-soft shadow-xs">
                <span className="flex size-2 rounded-full bg-accent-500" />
                <span>One QR. Endless updates.</span>
              </div>
              
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-ink leading-[1.12]">
                Create QR codes that{" "}
                <span className="underline decoration-accent-400 decoration-4 underline-offset-4">
                  never need
                </span>{" "}
                to be reprinted.
              </h1>

              <p className="max-w-2xl text-lg text-muted sm:text-xl font-normal leading-relaxed">
                Generate Dynamic QR Codes, change their destination anytime, and track every scan from one simple dashboard.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Button asChild size="lg" variant="primary" className="w-full sm:w-auto text-[15px] shadow-lift">
                  <Link to={user ? "/qr/new" : "/register"}>
                    <span>Create a QR</span>
                    <ArrowRight className="size-4 ml-1" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary" className="w-full sm:w-auto text-[15px]">
                  <a href="#how-it-works">See how it works</a>
                </Button>
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-6 pt-4 text-[13px] text-muted">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-accent-600" />
                  <span>Free to try</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-accent-600" />
                  <span>Instant downloads</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-accent-600" />
                  <span>Live redirects</span>
                </div>
              </div>
            </div>

            {/* Interactive/Visual Hero Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm rounded-3xl border border-line bg-surface p-6 shadow-pop">
                <div className="flex items-center justify-between border-b border-line pb-4 mb-5">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-accent-700 bg-accent-50 px-2 py-0.5 rounded-full">
                      Live Preview
                    </span>
                    <h3 className="mt-1 text-[16px] font-semibold text-ink">Restaurant Menu</h3>
                  </div>
                  <span className="text-[12px] font-mono text-muted">/r/a8F92kLm</span>
                </div>

                <div className="relative mx-auto max-w-[240px]">
                  <QRPreview 
                    content="https://flowqr.app/r/demo123" 
                    scanning={true} 
                    className="shadow-xs" 
                  />
                </div>

                <div className="mt-5 rounded-2xl bg-canvas p-3.5 border border-line/80 space-y-2">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-muted">Target URL</span>
                    <span className="font-mono text-ink font-medium">https://example.com/menu</span>
                  </div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-muted">Status</span>
                    <span className="font-medium text-accent-600">Active · 1,284 scans</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-line text-center">
                  <p className="text-[12px] text-muted">
                    QR image stays permanent while the destination changes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Static vs Dynamic Comparison Section */}
      <section className="py-20 bg-surface border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Static vs. Dynamic QR Codes
            </h2>
            <p className="mt-3 text-muted text-base">
              Choose the right type for your project. Dynamic QR codes offer maximum flexibility and peace of mind.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Dynamic Card */}
            <div className="relative rounded-3xl border-2 border-navy-900 bg-surface p-8 shadow-lift">
              <div className="absolute -top-3.5 left-8 bg-navy-900 text-white text-[12px] font-medium px-3 py-1 rounded-full">
                Most Popular
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="grid size-10 place-items-center rounded-xl bg-accent-50 text-accent-600">
                  <RefreshCw className="size-5" />
                </div>
                <h3 className="text-xl font-bold">Dynamic QR Codes</h3>
              </div>
              <p className="text-muted text-[14.5px] leading-relaxed mb-6">
                The QR codes encode a permanent redirect link. You can change where it points anytime from your dashboard without reprinting.
              </p>
              <ul className="space-y-3 text-[14px]">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4 text-accent-600 shrink-0" />
                  <span>Update destination URL at any time</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4 text-accent-600 shrink-0" />
                  <span>Track scan counts and analytics</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4 text-accent-600 shrink-0" />
                  <span>Enable or disable redirects on demand</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4 text-accent-600 shrink-0" />
                  <span>Perfect for marketing, menus, events & packaging</span>
                </li>
              </ul>
            </div>

            {/* Static Card */}
            <div className="rounded-3xl border border-line bg-canvas p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="grid size-10 place-items-center rounded-xl bg-surface border border-line text-ink-soft">
                  <Link2 className="size-5" />
                </div>
                <h3 className="text-xl font-bold">Static QR Codes</h3>
              </div>
              <p className="text-muted text-[14.5px] leading-relaxed mb-6">
                The final URL is encoded directly into the QR image itself. It points directly to the destination without any redirect.
              </p>
              <ul className="space-y-3 text-[14px] text-ink-soft">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4 text-muted shrink-0" />
                  <span>Permanent, uneditable destination</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4 text-muted shrink-0" />
                  <span>Works completely offline without redirect servers</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4 text-muted shrink-0" />
                  <span>No scan tracking or redirect controls</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4 text-muted shrink-0" />
                  <span>Ideal for Wi-Fi credentials or permanent links</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-canvas border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Everything you need for QR management
            </h2>
            <p className="mt-3 text-muted text-base">
              Built with professional grade reliability, instantaneous redirects, and detailed insights.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card p-6">
              <div className="grid size-11 place-items-center rounded-xl bg-navy-900/[0.05] text-ink mb-4">
                <RefreshCw className="size-5 text-accent-600" />
              </div>
              <h3 className="font-semibold text-base mb-2">Dynamic QR Codes</h3>
              <p className="text-[13.5px] text-muted leading-relaxed">
                Update where your QR sends people without creating or printing a new QR code.
              </p>
            </div>

            <div className="card p-6">
              <div className="grid size-11 place-items-center rounded-xl bg-navy-900/[0.05] text-ink mb-4">
                <Link2 className="size-5 text-navy-700" />
              </div>
              <h3 className="font-semibold text-base mb-2">Static QR Codes</h3>
              <p className="text-[13.5px] text-muted leading-relaxed">
                Encode a URL directly into a QR code for permanent, standalone destinations.
              </p>
            </div>

            <div className="card p-6">
              <div className="grid size-11 place-items-center rounded-xl bg-navy-900/[0.05] text-ink mb-4">
                <BarChart3 className="size-5 text-accent-600" />
              </div>
              <h3 className="font-semibold text-base mb-2">Scan Analytics</h3>
              <p className="text-[13.5px] text-muted leading-relaxed">
                See total scans, device categories, browser, and engagement insights from every scan.
              </p>
            </div>

            <div className="card p-6">
              <div className="grid size-11 place-items-center rounded-xl bg-navy-900/[0.05] text-ink mb-4">
                <Download className="size-5 text-navy-700" />
              </div>
              <h3 className="font-semibold text-base mb-2">Easy Downloads</h3>
              <p className="text-[13.5px] text-muted leading-relaxed">
                Ready for digital or high-resolution print. Download vector SVG and crisp PNGs instantly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 bg-surface border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              How it works
            </h2>
            <p className="mt-3 text-muted text-base">
              Four simple steps from creation to real-time management.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="text-3xl font-extrabold text-navy-900/20 font-mono">01</div>
              <h3 className="font-bold text-lg text-ink">Create your QR</h3>
              <p className="text-[14px] text-muted leading-relaxed">
                Enter your destination URL and choose Static or Dynamic.
              </p>
            </div>

            <div className="space-y-3">
              <div className="text-3xl font-extrabold text-navy-900/20 font-mono">02</div>
              <h3 className="font-bold text-lg text-ink">Download and share</h3>
              <p className="text-[14px] text-muted leading-relaxed">
                Download the QR and place it on menus, posters, packaging, business cards, websites, or signage.
              </p>
            </div>

            <div className="space-y-3">
              <div className="text-3xl font-extrabold text-navy-900/20 font-mono">03</div>
              <h3 className="font-bold text-lg text-ink">Update anytime</h3>
              <p className="text-[14px] text-muted leading-relaxed">
                With Dynamic QR, change the destination whenever you need to. The printed QR continues working.
              </p>
            </div>

            <div className="space-y-3">
              <div className="text-3xl font-extrabold text-navy-900/20 font-mono">04</div>
              <h3 className="font-bold text-lg text-ink">Track scans</h3>
              <p className="text-[14px] text-muted leading-relaxed">
                View scan activity, device categories, and performance from your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-20 bg-navy-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 grid-bg-dark -z-0 opacity-40" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Never reprint a QR code again.
          </h2>
          <p className="text-slate-300 text-lg max-w-xl mx-auto">
            Join users who trust FlowQR for agile, dynamic marketing and operations.
          </p>
          <div className="pt-2">
            <Button asChild size="lg" variant="inverted" className="shadow-lift font-semibold">
              <Link to="/register">Create your first QR</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer per Copy spec */}
      <footer className="mt-auto border-t border-line bg-surface py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <Logo />
          <p className="text-[13px] text-muted font-medium">Create. Update. Track.</p>
          <p className="text-[13px] text-subtle">© 2026 FlowQR. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
