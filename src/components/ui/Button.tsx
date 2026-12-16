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
    "inline-flex items-center justify-center font-semibold rounded-full transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none";

  const variants: Record<string, string> = {
    primary:
      "bg-gradient-to-r from-[#A54B22] to-[#8C3E1B] text-white hover:from-[#8C3E1B] hover:to-[#181A1F] shadow-[0_10px_24px_-8px_rgba(165, 75, 34,0.55)]",
    teal:
      "bg-[#181A1F] dark:bg-[#14382C] text-white hover:bg-[#A54B22] shadow-[0_8px_20px_-6px_rgba(24,26,31,0.35)]",
    secondary:
      "bg-sand text-ink hover:bg-[#181A1F] hover:text-white",
    outline:
      "border border-black/12 dark:border-white/15 bg-white dark:bg-[#142620] text-[#181A1F] dark:text-white hover:bg-[#181A1F] hover:text-white dark:hover:bg-[#14382C] shadow-xs",
    ghost:
      "text-slate-600 dark:text-slate-300 hover:text-[#181A1F] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10",
    danger:
      "bg-red-600 text-white hover:bg-red-700 shadow-[0_6px_16px_-4px_rgba(220,38,38,0.45)]",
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
