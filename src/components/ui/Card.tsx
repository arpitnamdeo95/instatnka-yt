import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  glass?: boolean;
}

export function Card({
  children,
  hover = false,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-forest/15 bg-cream-2 shadow-[4px_6px_0px_rgba(18,56,41,0.07)] ${
        hover
          ? "transition-all duration-200 hover:-translate-y-1 hover:shadow-[8px_12px_0px_rgba(18,56,41,0.12)] hover:border-peacock/40"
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
    default: "bg-forest/10 text-forest",
    violet: "bg-peacock/12 text-peacock border border-peacock/25",
    teal: "bg-forest text-cream-2",
    amber: "bg-gold/25 text-forest border border-gold/50",
    danger: "bg-red-50 text-red-700 border border-red-200",
    success: "bg-emerald-50 text-emerald-800 border border-emerald-200",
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
      className={`animate-pulse rounded-lg bg-forest/10 ${className}`}
      aria-hidden="true"
    />
  );
}
