import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "teal";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center font-semibold rounded-full transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/35 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none";

  const variants: Record<string, string> = {
    primary:
      "bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#6366F1] dark:hover:bg-[#4F46E5] text-white shadow-sm",
    teal:
      "bg-[#0F172A] dark:bg-indigo-600 text-white hover:bg-[#4F46E5] shadow-xs",
    secondary:
      "bg-slate-100 text-[#0F172A] hover:bg-[#0F172A] hover:text-white",
    outline:
      "border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-[#0F172A] dark:text-white hover:border-[#4F46E5] hover:text-[#4F46E5] dark:hover:border-indigo-400 dark:hover:text-indigo-300 shadow-2xs",
    ghost:
      "text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10",
    danger:
      "bg-rose-600 text-white hover:bg-rose-700 shadow-xs",
  };

  const sizes: Record<string, string> = {
    sm: "h-9 px-4 text-xs sm:text-sm gap-1.5",
    md: "h-11 px-5 text-sm gap-2",
    lg: "h-12 px-7 text-sm sm:text-base gap-2",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : null}
      {children}
    </button>
  );
}
