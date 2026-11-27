import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  glass?: boolean;
}

export function Card({
  children,
  hover = false,
  glass = false,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 ${
        glass ? "glass-card" : "bg-white"
      } shadow-sm ${
        hover
          ? "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-200"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  variant = "default",
  className = "",
}: {
  children: React.ReactNode;
  variant?: "default" | "violet" | "teal" | "amber" | "danger" | "success";
  className?: string;
}) {
  const styles: Record<string, string> = {
    default: "bg-slate-100 text-slate-700",
    violet: "bg-indigo-50 text-indigo-700 border border-indigo-200/60",
    teal: "bg-teal-50 text-teal-700 border border-teal-200/60",
    amber: "bg-amber-50 text-amber-800 border border-amber-200/60",
    danger: "bg-red-50 text-red-700 border border-red-200/60",
    success: "bg-emerald-50 text-emerald-700 border border-emerald-200/60",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-200/80 ${className}`}
      aria-hidden="true"
    />
  );
}
