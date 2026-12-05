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
      className={`rounded-2xl border border-forest/12 ${
        glass
          ? "bg-cream-2/80 backdrop-blur-md"
          : "bg-cream-2"
      } shadow-[0_6px_24px_-6px_rgba(20,35,65,0.08),0_2px_6px_-2px_rgba(20,35,65,0.04)] ${
        hover
          ? "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-8px_rgba(20,35,65,0.14),0_4px_10px_-4px_rgba(20,35,65,0.06)] hover:border-forest/25"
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
    default: "bg-forest/8 text-forest border border-forest/12",
    violet: "bg-peacock/12 text-peacock border border-peacock/25",
    teal: "bg-forest text-cream-2 border border-forest/20",
    amber: "bg-gold/20 text-forest border border-gold/45",
    danger: "bg-red-500/12 text-red-700 border border-red-500/25",
    success: "bg-emerald-500/12 text-emerald-700 border border-emerald-500/25",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-forest/10 ${className}`}
      aria-hidden="true"
    />
  );
}
