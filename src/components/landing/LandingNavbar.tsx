"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { LANDING_CONTENT } from "@/data/landingContent";
import { useAuth } from "@/lib/auth";
import { Menu, X, ArrowUpRight, Sparkles } from "lucide-react";

export const LandingNavbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { nav } = LANDING_CONTENT;
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-[#090A0E]/85 backdrop-blur-md border-b border-white/[0.08] py-3.5 shadow-2xl"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav
          className="flex items-center justify-between"
          aria-label="Main Navigation"
        >
          {/* Brand Logo */}
          <Link
            href="/"
            className="group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F800] rounded-xl"
            aria-label="InsightED Home"
          >
            <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 group-hover:border-[#D2F800]/50 transition-all shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 text-[#D2F800] group-hover:scale-110 transition-transform"
                aria-hidden="true"
              >
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
            </div>
            <div className="flex flex-col text-left">
              <span className="font-extrabold text-lg tracking-tight text-white group-hover:text-[#D2F800] transition-colors leading-none">
                {nav.brand}
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#D2F800] mt-0.5">
                {nav.badge}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            {nav.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-zinc-300 hover:text-white transition-colors focus:outline-none focus-visible:text-[#D2F800]"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center gap-3.5">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                prefetch
                scroll={true}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#D2F800] text-black font-extrabold text-sm shadow-[0_0_24px_-3px_rgba(210,248,0,0.4)] hover:bg-[#c3e600] hover:scale-105 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Go to dashboard</span>
                <ArrowUpRight className="w-4 h-4 stroke-[3]" />
              </Link>
            ) : (
              <>
                <Link
                  href={nav.loginHref}
                  prefetch
                  scroll={true}
                  className="px-4 py-2 rounded-xl border border-white/15 text-sm font-semibold text-zinc-200 hover:text-white hover:border-[#D2F800]/60 hover:bg-white/[0.04] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F800]"
                >
                  {nav.loginText}
                </Link>
                <Link
                  href={nav.ctaHref}
                  prefetch
                  scroll={true}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#D2F800] text-black font-bold text-sm shadow-[0_0_20px_-3px_rgba(210,248,0,0.35)] hover:bg-[#c3e600] hover:scale-105 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>{nav.ctaText}</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger Toggle Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              type="button"
              className="p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F800]"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden animate-in fade-in slide-in-from-top-4 duration-200 bg-[#0D0F13] border-b border-white/10 px-6 py-6 shadow-2xl">
          <div className="flex flex-col gap-4">
            {nav.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-medium text-zinc-300 hover:text-white py-1 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
              {isLoggedIn ? (
                <Link
                  href="/dashboard"
                  prefetch
                  scroll={true}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center py-3 rounded-xl bg-[#D2F800] text-black font-extrabold text-sm shadow-[0_0_20px_-3px_rgba(210,248,0,0.4)]"
                >
                  Go to dashboard →
                </Link>
              ) : (
                <>
                  <Link
                    href={nav.loginHref}
                    prefetch
                    scroll={true}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl border border-white/20 text-sm font-semibold text-white"
                  >
                    {nav.loginText}
                  </Link>
                  <Link
                    href={nav.ctaHref}
                    prefetch
                    scroll={true}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl bg-[#D2F800] text-black font-bold text-sm shadow-[0_0_20px_-3px_rgba(210,248,0,0.4)]"
                  >
                    {nav.ctaText}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

