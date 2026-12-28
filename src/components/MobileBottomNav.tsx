"use client";

/**
 * MobileBottomNav: bottom tab bar for screens narrower than 768px (Tailwind `md`).
 *
 * Shows 4 primary modules + a "More" button that opens a bottom sheet with the rest.
 * Hidden on md and up, where the existing SidebarNav is used.
 *
 * Wire-up (src/app/dashboard/layout.tsx):
 *   1. import MobileBottomNav from "@/components/MobileBottomNav";
 *   2. Hide the sidebar on phones: wrap <SidebarNav /> in <div className="hidden md:block">,
 *      or add "hidden md:flex" to SidebarNav's root element.
 *   3. Add bottom padding to <main> so content is not hidden behind the bar:
 *      className="... pb-24 md:pb-0"
 *   4. Render <MobileBottomNav onOpenProfile={...} /> once, inside the providers, after <main>.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpenCheck,
  Bot,
  Briefcase,
  GraduationCap,
  Layers,
  LayoutGrid,
  MoreHorizontal,
  School,
  Settings,
  TrendingUp,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";

type NavItem = { label: string; href: string; icon: LucideIcon; comingSoon?: boolean };

const PRIMARY: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: LayoutGrid },
  { label: "Academic", href: "/dashboard/academic", icon: GraduationCap },
  { label: "Skills", href: "/dashboard/performance", icon: TrendingUp },
  { label: "Career", href: "/dashboard/career", icon: Briefcase },
];

const MORE: NavItem[] = [
  { label: "AI Advisor", href: "/dashboard/ai-advisor", icon: Bot },
  { label: "Knowledge Hub", href: "/dashboard/knowledge", icon: BookOpenCheck, comingSoon: true },
  { label: "Services", href: "/dashboard/services", icon: Layers, comingSoon: true },
  { label: "Campus Life", href: "/dashboard/campus", icon: School, comingSoon: true },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

function isActive(pathname: string, href: string) {
  // "/dashboard" must match exactly, otherwise it would light up on every sub-page.
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href);
}

export default function MobileBottomNav({
  onOpenProfile,
}: {
  onOpenProfile: () => void;
}) {
  const pathname = usePathname() ?? "/dashboard";
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = MORE.some((item) => isActive(pathname, item.href));

  // Close the sheet whenever the route changes.
  useEffect(() => setMoreOpen(false), [pathname]);

  // Close on Escape.
  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMoreOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  return (
    <>
      {/* "More" bottom sheet */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.button
              aria-label="Close menu"
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-label="More modules"
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl border-t border-white/10 bg-[#14161C] px-4 pt-3 md:hidden"
              style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 6rem)" }}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="text-sm font-semibold text-white">More modules</span>
                <button
                  onClick={() => setMoreOpen(false)}
                  className="rounded-full p-2 text-white/60 active:bg-white/10"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>
              <ul className="grid grid-cols-3 gap-3">
                {MORE.map(({ label, href, icon: Icon, comingSoon }) => {
                  const active = isActive(pathname, href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        className={`relative flex flex-col items-center gap-2 rounded-2xl border px-2 py-4 text-xs font-medium transition-colors ${
                          active
                            ? "border-[#D4FF00]/40 bg-[#D4FF00]/10 text-[#D4FF00]"
                            : "border-white/5 bg-white/5 text-white/70 active:bg-white/10"
                        }`}
                      >
                        {comingSoon && (
                          <span className="absolute right-1.5 top-1.5 rounded bg-white/10 px-1 text-[9px] text-white/60">
                            Soon
                          </span>
                        )}
                        <Icon size={22} />
                        {label}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onOpenProfile();
                    }}
                    className="flex w-full flex-col items-center gap-2 rounded-2xl border border-white/5 bg-white/5 px-2 py-4 text-xs font-medium text-white/70 transition-colors active:bg-white/10"
                  >
                    <UserRound size={22} />
                    Profile
                  </button>
                </li>
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom tab bar */}
      <nav
        aria-label="Main navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#090A0E]/95 backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto flex max-w-md items-stretch justify-between px-2">
          {PRIMARY.map(({ label, href, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  prefetch
                  aria-current={active ? "page" : undefined}
                  className="relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium"
                >
                  {active && (
                    <motion.span
                      layoutId="mobileNavActivePill"
                      className="absolute top-2 h-8 w-14 rounded-full bg-[#D4FF00]"
                      transition={{ type: "spring", damping: 30, stiffness: 350 }}
                    />
                  )}
                  <Icon size={20} className={`relative z-10 ${active ? "text-black" : "text-white/60"}`} />
                  <span className={`relative z-10 mt-1 ${active ? "text-[#D4FF00]" : "text-white/50"}`}>{label}</span>
                </Link>
              </li>
            );
          })}
          <li className="flex-1">
            <button
              onClick={() => setMoreOpen((o) => !o)}
              aria-expanded={moreOpen}
              aria-haspopup="dialog"
              className="relative flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-medium"
            >
              {moreActive && !moreOpen && (
                <motion.span
                  layoutId="mobileNavActivePill"
                  className="absolute top-2 h-8 w-14 rounded-full bg-[#D4FF00]"
                />
              )}
              <MoreHorizontal
                size={20}
                className={`relative z-10 ${moreActive && !moreOpen ? "text-black" : "text-white/60"}`}
              />
              <span className={`relative z-10 mt-1 ${moreActive || moreOpen ? "text-[#D4FF00]" : "text-white/50"}`}>
                More
              </span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
