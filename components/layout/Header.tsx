"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "@/components/ui/AppLink";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import SearchBar from "../ui/SearchBar";
import BlazeMark from "../ui/BlazeMark";
import Icon from "../ui/Icon";

const navItems = [
  { href: "/identify", label: "Identify" },
  { href: "/explore", label: "Explore" },
  { href: "/browse", label: "Browse" },
  { href: "/map", label: "Map" },
  { href: "/compare", label: "Compare" },
  { href: "/common", label: "Common" },
  { href: "/learn", label: "Learn" },
];

/** The painted blaze that marks the page you are on, as on a trail. */
function Blaze({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`h-3.5 w-[7px] rounded-[1px] bg-blaze transition-opacity ${
        active ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuAnimating, setMenuAnimating] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleAnimationComplete = useCallback(() => {
    setMenuAnimating(false);
  }, []);

  // Close mobile menu on click outside
  useEffect(() => {
    if (!mobileMenuOpen) return;
    function handleClick(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [mobileMenuOpen]);

  return (
    <header
      ref={headerRef}
      className="on-spruce sticky top-0 z-50 bg-forest-dark text-white"
      role="banner"
    >
      <div className="page-shell flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="NE Nature Explorer — Home"
        >
          <BlazeMark />
          <span className="font-display text-lg font-bold leading-none">NE Nature</span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center">
          {navItems.map((item) => {
            const isActive = !!pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-11 items-center gap-1.5 pl-1 pr-3 font-ui text-base transition-colors ${
                  isActive ? "font-semibold text-white" : "font-medium text-white/75 hover:text-white"
                }`}
              >
                <Blaze active={isActive} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop search */}
        <div
          className="hidden lg:flex w-64 items-center gap-1"
          role="search"
          aria-label="Site search"
        >
          <div className="min-w-0 flex-1">
            <SearchBar />
          </div>
          <Link
            href="/search"
            aria-label="Open full search page with filters"
            title="Search with filters"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Icon name="filter" />
          </Link>
        </div>

        {/* Mobile: search + menu */}
        <div className="-mr-2 flex items-center lg:hidden">
          <Link
            href="/search"
            aria-label="Search"
            className="flex h-11 w-11 items-center justify-center text-white/85 hover:text-white"
          >
            <Icon name="search" className="h-6 w-6" />
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-11 w-11 items-center justify-center text-white/85 hover:text-white"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            <Icon name={mobileMenuOpen ? "close" : "menu"} className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            onAnimationStart={() => setMenuAnimating(true)}
            onAnimationComplete={handleAnimationComplete}
            className={`absolute inset-x-0 top-full bg-forest-dark shadow-lg lg:hidden ${
              menuAnimating ? "overflow-hidden" : "overflow-visible"
            }`}
          >
            <nav aria-label="Mobile navigation" className="page-shell pb-5 pt-1">
              {navItems.map((item) => {
                const isActive = !!pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex h-12 items-center gap-3 border-b border-white/10 font-ui text-lg ${
                      isActive ? "font-semibold text-white" : "font-medium text-white/80"
                    }`}
                  >
                    <Blaze active={isActive} />
                    {item.label}
                  </Link>
                );
              })}
              <div className="mt-4" role="search" aria-label="Site search">
                <SearchBar />
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
