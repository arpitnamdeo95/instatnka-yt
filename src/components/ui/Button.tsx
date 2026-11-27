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
    "inline-flex items-center justify-center font-semibold rounded-full transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

  const variants: Record<string, string> = {
    primary:
      "bg-terracotta text-cream-2 hover:bg-forest shadow-[4px_6px_0px_rgba(18,56,41,0.14)]",
    teal:
      "bg-forest text-cream-2 hover:bg-forest-2 shadow-[4px_6px_0px_rgba(18,56,41,0.14)]",
    secondary:
      "bg-forest-2 text-cream-2 hover:bg-forest shadow-sm",
    outline:
      "border-2 border-forest bg-transparent text-forest hover:bg-forest hover:text-cream",
    ghost:
      "text-forest/80 hover:text-forest hover:bg-forest/5",
    danger:
      "bg-red-600 text-white hover:bg-red-700 shadow-sm",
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
