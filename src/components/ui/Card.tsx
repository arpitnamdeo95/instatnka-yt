import React from "react";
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
      className={`rounded-[24px] border border-black/[0.05] dark:border-white/[0.08] ${glass ? "bg-cream-2/85 backdrop-blur-md" : "bg-cream-2"
        } shadow-[0_10px_34px_-14px_rgba(15,23,42,0.09),0_2px_6px_-2px_rgba(15,23,42,0.04)] ${hover
          ? "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-14px_rgba(37,99,235,0.16)] hover:border-blue-500/25"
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
    default: "bg-sand text-ink border border-black/[0.06] dark:border-white/10",
    violet: "bg-blue-500/12 text-blue-700 dark:text-blue-300 border border-blue-500/25",
    teal: "bg-[#181A1F] dark:bg-blue-600 text-white border border-transparent",
    amber: "bg-[#C9F269] text-[#181A1F] border border-[#b6e050]",
    danger: "bg-red-500/12 text-red-700 dark:text-red-300 border border-red-500/25",
    success: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25",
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
      className={`animate-pulse rounded-xl bg-black/8 dark:bg-white/10 ${className}`}
      aria-hidden="true"
    />
  );
}
