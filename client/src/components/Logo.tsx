import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export function LogoMark({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden>
      <rect width="32" height="32" rx="9" fill={inverted ? "#fff" : "#0b1424"} />
      <g fill={inverted ? "#0b1424" : "#fff"}>
        <rect x="7" y="7" width="7" height="7" rx="1.6" />
        <rect x="18" y="7" width="7" height="7" rx="1.6" />
        <rect x="7" y="18" width="7" height="7" rx="1.6" />
      </g>
      <path d="M18 18h3v3h-3zM22 22h3v3h-3z" fill="#3ecf8e" />
    </svg>
  );
}

export function Logo({ to = "/", inverted, className }: { to?: string; inverted?: boolean; className?: string }) {
  return (
    <Link to={to} className={cn("inline-flex items-center gap-2.5 group", className)} aria-label="FlowQR home">
      <LogoMark inverted={inverted} className="transition-transform duration-300 group-hover:rotate-[-6deg]" />
      <span className={cn("text-[17px] font-semibold tracking-tight", inverted ? "text-white" : "text-ink")}>
        FlowQR
      </span>
    </Link>
  );
}
