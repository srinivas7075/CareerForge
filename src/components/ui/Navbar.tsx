"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const navItems = [
  { label: "Home", href: "/", icon: "◆" },
  { label: "Resources", href: "/resources", icon: "◈" },
  { label: "Intelligence", href: "/intelligence", icon: "◇" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border-default bg-bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-[family-name:var(--font-heading)] text-lg font-semibold text-accent">
            Career Forge
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative px-4 py-2 text-sm transition-colors"
              >
                <span
                  className={
                    isActive ? "text-text-primary" : "text-text-muted hover:text-text-secondary"
                  }
                >
                  <span className="mr-1.5">{item.icon}</span>
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="navbar-indicator"
                    className="absolute bottom-0 left-2 right-2 h-0.5 bg-accent"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-bg-elevated border border-border-default flex items-center justify-center text-xs text-text-muted">
            U
          </div>
        </div>
      </div>
    </nav>
  );
}
