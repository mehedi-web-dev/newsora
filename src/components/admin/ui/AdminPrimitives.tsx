"use client";

import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
}

export function AdminButton({
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  children,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-1.5 font-bold tracking-wide uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-50";
  const sizes = size === "sm" ? "h-8 px-3 text-[11px]" : "h-10 px-4 text-xs";
  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary: "bg-brand text-white hover:bg-brand-dark",
    secondary:
      "border border-border-strong bg-bg text-ink hover:border-ink hover:bg-surface",
    danger: "border border-brand bg-bg text-brand hover:bg-brand hover:text-white",
    ghost: "text-ink-secondary hover:bg-surface hover:text-ink",
  };

  return (
    <button
      disabled={disabled}
      className={`${base} ${sizes} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function AdminInput({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`h-10 w-full border border-border-strong bg-bg px-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none disabled:bg-surface ${className}`}
      {...props}
    />
  );
}

export function AdminSelect({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`h-10 w-full border border-border-strong bg-bg px-3 text-sm text-ink focus:border-brand focus:outline-none disabled:bg-surface ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function AdminTextarea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`w-full border border-border-strong bg-bg p-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none disabled:bg-surface ${className}`}
      {...props}
    />
  );
}

export function StatusBadge({ value }: { value: string }) {
  const styles: Record<string, string> = {
    PUBLISHED: "border-emerald-700/30 bg-emerald-50 text-emerald-900",
    ACTIVE: "border-emerald-700/30 bg-emerald-50 text-emerald-900",
    APPROVED: "border-sky-700/30 bg-sky-50 text-sky-900",
    PENDING_REVIEW: "border-amber-700/30 bg-amber-50 text-amber-900",
    SCHEDULED: "border-indigo-700/30 bg-indigo-50 text-indigo-900",
    DRAFT: "border-border-strong bg-surface text-ink-secondary",
    REJECTED: "border-brand/40 bg-red-50 text-brand",
    SUSPENDED: "border-brand/40 bg-red-50 text-brand",
    ARCHIVED: "border-border-strong bg-surface-alt text-ink-muted",
    SUPER_ADMIN: "border-brand bg-brand text-white",
    ADMIN: "border-ink bg-ink text-white",
    EDITOR: "border-border-strong bg-surface text-ink",
    JOURNALIST: "border-border-strong bg-bg text-ink-secondary",
    CONTRIBUTOR: "border-border bg-bg text-ink-muted",
  };

  const cls = styles[value] ?? "border-border-strong bg-surface text-ink";

  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${cls}`}
    >
      {value.replace(/_/g, " ")}
    </span>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md border border-border-strong border-t-4 border-t-brand bg-bg p-6 shadow-md">
        <h2
          id="confirm-dialog-title"
          className="font-serif text-xl font-bold text-ink"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{message}</p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <AdminButton
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </AdminButton>
          <AdminButton
            type="button"
            variant={danger ? "primary" : "primary"}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Processing..." : confirmLabel}
          </AdminButton>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="border border-border bg-surface p-8 text-center">
      <h3 className="font-serif text-lg font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2 border border-border bg-bg p-4" aria-busy="true">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-10 w-full animate-pulse bg-surface-alt"
        />
      ))}
    </div>
  );
}

export function PaginationBar({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs">
      <span className="font-medium text-ink-muted">
        Page {page} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <AdminButton
          type="button"
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </AdminButton>
        <AdminButton
          type="button"
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </AdminButton>
      </div>
    </div>
  );
}
