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
    "inline-flex items-center justify-center font-semibold rounded-full transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/35 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none";

  const variants: Record<string, string> = {
    primary:
      "bg-[#0F5C4C] hover:bg-[#0B463A] dark:bg-[#0D9488] dark:hover:bg-[#0F766E] text-white shadow-sm",
    teal:
      "bg-[#18181B] dark:bg-emerald-600 text-white hover:bg-[#0F5C4C] shadow-xs",
    secondary:
      "bg-sand text-ink hover:bg-[#142620] hover:text-white",
    outline:
      "border border-stone-300/90 dark:border-white/15 bg-white dark:bg-[#151B23] text-[#18181B] dark:text-white hover:border-[#0F5C4C] hover:text-[#0F5C4C] dark:hover:border-teal-400 dark:hover:text-teal-300 shadow-2xs",
    ghost:
      "text-stone-600 dark:text-slate-300 hover:text-[#18181B] dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-white/10",
    danger:
      "bg-red-600 text-white hover:bg-red-700 shadow-xs",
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
