import { Link } from "react-router-dom";
import { ArrowLeft, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 text-center">
      <Logo className="mb-8" />
      <div className="grid size-16 place-items-center rounded-3xl bg-navy-900/[0.05] text-ink mb-4">
        <HelpCircle className="size-8 text-muted" />
      </div>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">Page Not Found</h1>
      <p className="mt-2 text-sm text-muted max-w-sm">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <div className="mt-6">
        <Button asChild variant="primary">
          <Link to="/">
            <ArrowLeft className="size-4 mr-2" />
            <span>Back to Home</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
