import * as React from "react";
import { cn } from "@/lib/utils";

const fieldBase =
  "w-full rounded-xl border bg-surface px-3.5 text-[14px] text-ink placeholder:text-subtle transition-[border-color,box-shadow] duration-150 outline-none border-line hover:border-line-strong focus:border-navy-600 focus:ring-4 focus:ring-navy-900/[0.06] aria-[invalid=true]:border-danger-500 aria-[invalid=true]:focus:ring-danger-500/10 disabled:opacity-60";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(fieldBase, "h-11", className)} {...props} />
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(fieldBase, "min-h-[88px] py-3 resize-none leading-relaxed", className)} {...props} />
  )
);
Textarea.displayName = "Textarea";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("block text-[13px] font-medium text-ink", className)} {...props} />;
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}

/** Label + control + hint/error, wired up for accessibility. */
export function Field({ id, label, hint, error, optional, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <Label htmlFor={id}>{label}</Label>
        {optional && <span className="text-[12px] text-subtle">Optional</span>}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[12.5px] text-muted -mt-0.5 mb-1">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[12.5px] font-medium text-danger-600 animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}
