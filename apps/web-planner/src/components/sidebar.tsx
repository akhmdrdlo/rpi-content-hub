"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { BookOpenCheck, Boxes, CalendarDays, Clapperboard, Film, Flag, LayoutDashboard, Menu, Radar, X } from "lucide-react";
import { ArabesquePattern } from "@/components/brand/arabesque-pattern";
import { ScallopEdge } from "@/components/brand/scallop-edge";
import { StarMedallion } from "@/components/brand/star-medallion";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/campaigns", label: "Kampanye", icon: Flag },
  { href: "/planner", label: "Planner", icon: CalendarDays },
  { href: "/viral-radar", label: "Viral Radar", icon: Radar },
  { href: "/studio", label: "Studio", icon: Clapperboard },
  { href: "/assets", label: "Aset", icon: Boxes },
  { href: "/dalil", label: "Bank Dalil", icon: BookOpenCheck },
  { href: "/queue", label: "Antrean Render", icon: Film },
] as const;

const focusOnGreen = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function Wordmark({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className={cn("inline-flex items-center gap-2 rounded-full bg-white px-4 py-2", focusOnGreen)}
    >
      <span className="font-heading text-lg font-extrabold tracking-tight text-primary">RPI</span>
      <span className="text-xs font-semibold text-navy">Content Hub</span>
    </Link>
  );
}

function NavLinks({
  onNavigate,
  onStartNav,
  pendingHref,
}: {
  onNavigate?: () => void;
  onStartNav?: (href: string) => void;
  pendingHref?: string | null;
}) {
  const pathname = usePathname();
  return (
    <ul className="flex flex-col gap-1">
      {nav.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        const loading = pendingHref === href && !active;
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={() => {
                if (!active) onStartNav?.(href);
                onNavigate?.();
              }}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white",
                active &&
                  "bg-sidebar-accent font-semibold text-ivory after:absolute after:inset-x-3 after:bottom-1.5 after:h-px after:bg-gold",
                loading && "bg-white/10 text-ivory",
                focusOnGreen,
              )}
            >
              <Icon className="size-4.5" aria-hidden />
              {label}
              {loading && (
                <span
                  aria-label="Memuat halaman"
                  className="ml-auto size-2 rounded-full bg-amber animate-ping"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function Sidebar() {
  const drawer = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const [navTarget, setNavTarget] = useState<{ from: string; to: string } | null>(null);
  const pendingHref = navTarget && navTarget.from === pathname ? navTarget.to : null;
  const startNav = (href: string) => setNavTarget({ from: pathname, to: href });
  const close = () => drawer.current?.close();

  return (
    <>
      {pendingHref && (
        <div
          role="progressbar"
          aria-label="Memuat halaman"
          className="fixed inset-x-0 top-0 z-50 h-1 overflow-hidden bg-gold/20"
        >
          <div className="animate-shimmer-bar h-full w-2/5 rounded-full bg-gradient-to-r from-gold via-amber to-white" />
        </div>
      )}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-10 bg-sidebar px-5 py-7 md:flex">
        <ArabesquePattern />
        <ScallopEdge side="left" className="absolute inset-y-0 left-full text-sidebar" />
        <StarMedallion size={22} drop={84} className="absolute top-0 right-7" />
        <StarMedallion size={14} drop={46} className="absolute top-0 right-16 opacity-80" />
        <div className="relative">
          <Wordmark />
        </div>
        <nav aria-label="Navigasi utama" className="relative">
          <NavLinks onStartNav={startNav} pendingHref={pendingHref} />
        </nav>
        <p className="relative mt-auto border-t border-gold/50 pt-4 font-serif text-base text-white/90 italic">
          Rumah Pelopor Indonesia
        </p>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gold/60 bg-sidebar px-4 md:hidden">
        <Wordmark />
        <button
          type="button"
          aria-label="Buka menu"
          onClick={() => drawer.current?.showModal()}
          className={cn("grid size-11 place-items-center rounded-lg text-white hover:bg-white/10", focusOnGreen)}
        >
          <Menu className="size-5" aria-hidden />
        </button>
      </header>

      {/* Native modal dialog: focus trap, inert background and Esc-to-close for free. */}
      <dialog
        ref={drawer}
        aria-label="Menu navigasi"
        onClick={(e) => e.target === e.currentTarget && close()}
        className="drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-sidebar p-0 text-white backdrop:bg-black/40 md:hidden"
      >
        <ArabesquePattern />
        <div className="relative flex h-full flex-col gap-8 px-5 py-5">
          <div className="flex items-center justify-between">
            <Wordmark onNavigate={close} />
            <button
              type="button"
              aria-label="Tutup menu"
              onClick={close}
              className={cn("grid size-11 place-items-center rounded-lg hover:bg-white/10", focusOnGreen)}
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <nav aria-label="Navigasi utama">
            <NavLinks onNavigate={close} onStartNav={startNav} pendingHref={pendingHref} />
          </nav>
        </div>
      </dialog>
    </>
  );
}
