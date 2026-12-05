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
    "inline-flex items-center justify-center font-semibold rounded-full transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none";

  const variants: Record<string, string> = {
    primary:
      "bg-gradient-to-r from-terracotta to-[#D94E32] text-white hover:from-[#D94E32] hover:to-forest shadow-[0_8px_20px_-6px_rgba(232,93,63,0.55)] hover:shadow-[0_10px_24px_-6px_rgba(20,35,65,0.45)]",
    teal:
      "bg-gradient-to-r from-forest to-[#1E3560] text-white hover:from-[#1E3560] hover:to-forest shadow-[0_8px_20px_-6px_rgba(20,35,65,0.4)]",
    secondary:
      "bg-forest-2 text-white hover:bg-forest shadow-sm",
    outline:
      "border border-forest/25 bg-cream-2/70 text-forest hover:bg-forest hover:text-white hover:border-forest shadow-xs",
    ghost:
      "text-forest/80 hover:text-forest hover:bg-forest/8",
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
