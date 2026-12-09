import { HTMLAttributes, forwardRef } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "interactive";
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className = "", variant = "default", children, ...props }, ref) => {
    const variants = {
      default: "bg-bg-surface border border-border-default",
      elevated: "bg-bg-elevated border border-border-default shadow-lg",
      interactive:
        "bg-bg-surface border border-border-default hover:border-border-focus hover:bg-bg-elevated transition-all duration-200 cursor-pointer",
    };

    return (
      <div
        ref={ref}
        className={`rounded-xl p-4 ${variants[variant]} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";
