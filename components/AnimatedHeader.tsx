"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Showcase", href: "#showcase" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

export default function AnimatedHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [activeSection, setActiveSection] = useState("showcase");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let rafId: number | null = null;

    const updateHeader = () => {
      const y = window.scrollY;
      setScrolled(y > 32);

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      setScrollPercent(pct);

      // Determine active section for the animated nav pill
      const sections = NAV_ITEMS.map((item) => item.href.replace("#", ""));
      let current = sections[0];
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) {
            current = id;
          }
        }
      }
      setActiveSection(current);
      rafId = null;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateHeader);
      }
    };

    updateHeader();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Razor-thin animated reading/scroll progress bar along top edge */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 transition-[width] duration-75 ease-out"
          style={{ width: `${scrollPercent}%` }}
        />
      </div>

      {/* Floating header that smoothly morphs into a frosted glass pill on scroll */}
      <header
        className={`fixed inset-x-0 top-0 z-40 flex justify-center px-3 sm:px-6 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] animate-header-in ${
          scrolled
            ? "pt-[max(0.5rem,env(safe-area-inset-top))]"
            : "pt-[max(0.65rem,env(safe-area-inset-top))]"
        }`}
      >
        <div
          className={`flex w-full items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            scrolled
              ? "max-w-3xl rounded-full border border-slate-200/80 bg-white/90 px-3.5 sm:px-4 py-1.5 sm:py-2 shadow-[0_8px_32px_rgba(15,23,42,0.08)] backdrop-blur-xl"
              : "max-w-6xl rounded-full border border-slate-200/60 md:border-transparent bg-white/90 md:bg-white/55 px-3.5 sm:px-4 py-1.5 sm:py-2.5 shadow-sm md:shadow-none backdrop-blur-md"
          }`}
        >
          {/* Brand mark */}
          <a
            href="#showcase"
            className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-slate-900"
          >
            <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white transition-transform duration-300 group-hover:scale-105">
              U
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            </span>
            <span className="flex items-center gap-0.5">
              Umesh
              <span className="text-indigo-600 transition-transform duration-300 group-hover:translate-x-0.5">
                .dev
              </span>
            </span>
          </a>

          {/* Desktop Navigation with animated active pill */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 rounded-full bg-slate-100/70 p-1"
          >
            {NAV_ITEMS.map((item) => {
              const id = item.href.replace("#", "");
              const isActive = activeSection === id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ${
                    isActive
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right CTA + Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            <a
              href="#contact"
              className="group hidden sm:inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition-all duration-300 hover:bg-indigo-600 hover:shadow-indigo-200 hover:shadow-md"
            >
              <span>Hire Me</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 bg-white/90 text-slate-700 transition-all active:scale-95 hover:bg-slate-100 md:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Animated Mobile Drawer */}
        <div
          className={`absolute left-4 right-4 top-full mt-2 overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 shadow-xl backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${
            mobileOpen
              ? "max-h-96 translate-y-0 opacity-100"
              : "pointer-events-none max-h-0 -translate-y-2 opacity-0"
          }`}
        >
          <div className="flex flex-col gap-1 p-3">
            {NAV_ITEMS.map((item) => {
              const id = item.href.replace("#", "");
              const isActive = activeSection === id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                  )}
                </a>
              );
            })}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-600"
            >
              Hire Me
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </header>
    </>
  );
}

