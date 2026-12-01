import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { BookOpenCheck, CalendarDays, Film, Flag, Lock, Radar, Sparkles } from "lucide-react";
import { ArabesquePattern } from "@/components/brand/arabesque-pattern";
import { ContentMix } from "@/components/brand/content-mix";
import { LabelTag } from "@/components/brand/label-tag";
import { MosqueSkyline } from "@/components/brand/mosque-skyline";
import { Rosette } from "@/components/brand/rosette";
import { ScallopEdge } from "@/components/brand/scallop-edge";
import { StarMedallion } from "@/components/brand/star-medallion";
import { EditorialLoading } from "@/components/editorial-loading";
import { Ornament } from "@/components/ornament";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { phaseStatus, type Campaign, type Phase } from "@/lib/campaigns";
import { listCampaigns } from "@/lib/campaigns-store";
import { daysBetween, formatDate, hijriParts, todayISO } from "@/lib/dates";
import { cn } from "@/lib/utils";

const slotLabel: Record<string, string> = { "thu-evening": "Kamis malam", "fri-morning": "Jumat pagi" };
const section = "border-t border-dotted border-gold pt-4";

export default function DashboardPage() {
  return (
    <Suspense fallback={<EditorialLoading label="Memuat ringkasan kampanye…" variant="hero" />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  await connection();
  const campaigns = await listCampaigns();
  const deadline = campaigns
    .flatMap((c) => (c.phases ?? []).filter((p) => p.hard_deadline).map((p) => ({ campaign: c, phase: p })))
    .at(0);
  const tracked = campaigns.filter((c) => c.phases);
  const ongoing = campaigns.filter((c) => c.cadence);

  return (
    <>
      <Hero deadline={deadline} />

      <div className="mt-16 grid gap-x-10 gap-y-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="tracker-heading">
          <h2 id="tracker-heading" className={cn(section, "mb-5 text-lg font-bold")}>
            Kampanye aktif
          </h2>
          <div className="space-y-6">
            {tracked.map((c) => (
              <CampaignTracker key={c.tag} campaign={c} />
            ))}
          </div>
        </section>

        <section aria-labelledby="actions-heading">
          <h2 id="actions-heading" className={cn(section, "mb-5 text-lg font-bold")}>
            Aksi cepat
          </h2>
          <ul className="flex flex-col gap-3">
            <li>
              <Link href="/planner" className={cn(buttonVariants(), "h-11 w-full justify-start gap-3 px-4")}>
                <CalendarDays aria-hidden />
                Buka kalender konten
              </Link>
            </li>
            <li>
              <Link href="/campaigns" className={cn(buttonVariants({ variant: "secondary" }), "h-11 w-full justify-start gap-3 px-4")}>
                <Flag aria-hidden />
                Buat &amp; kelola kampanye
              </Link>
            </li>
            <li>
              <Link href="/studio" className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full justify-start gap-3 px-4")}>
                <Sparkles aria-hidden />
                Susun rencana &amp; caption AI
              </Link>
            </li>
            <li>
              <Link href="/viral-radar" className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full justify-start gap-3 px-4")}>
                <Radar aria-hidden />
                Bedah hook konten viral
              </Link>
            </li>
            <li>
              <Link href="/queue" className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full justify-start gap-3 px-4")}>
                <Film aria-hidden />
                Antrean render video
              </Link>
            </li>
            <li>
              <Link href="/dalil" className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full justify-start gap-3 px-4")}>
                <BookOpenCheck aria-hidden />
                Verifikasi bank dalil
              </Link>
            </li>
          </ul>
        </section>

        <section aria-labelledby="mix-heading">
          <h2 id="mix-heading" className={cn(section, "text-lg font-bold")}>
            Komposisi konten mingguan
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">Target sesuai rules.md: 60% dakwah, 40% penggalangan.</p>
          <ContentMix />
        </section>

        <section aria-labelledby="cadence-heading">
          <h2 id="cadence-heading" className={cn(section, "text-lg font-bold")}>
            Ritme rutin
          </h2>
          <ul className="mt-5 divide-y divide-border">
            {ongoing.map((c) => {
              const [min, max] = c.cadence!.per_week;
              const slots = c.cadence!.preferred_slots?.map((s) => slotLabel[s] ?? s).join(" / ");
              return (
                <li key={c.tag} className="py-3">
                  <p className="text-sm font-semibold text-foreground">{c.name}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {min === max ? min : `${min}–${max}`}× per pekan{slots ? ` · ${slots}` : ""}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <MosqueSkyline className="mt-20 -mb-10 opacity-80 md:-mb-14" />
    </>
  );
}

function Hero({ deadline }: { deadline?: { campaign: Campaign; phase: Phase } }) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="animate-fade-up relative isolate grid overflow-hidden rounded-2xl bg-ivory ring-1 ring-gold/40 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]"
    >
      <div className="px-6 py-8 sm:px-10 sm:py-10 md:py-12 md:pr-36">
        <p className="border-t border-dotted border-gold pt-3 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase tabular-nums">
          No. 01 <span aria-hidden>·</span> Dashboard
        </p>
        <h1 id="hero-heading" className="mt-6 text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-5xl">
          Dashboard
          <span className="block font-serif text-3xl font-medium tracking-normal text-primary italic sm:text-4xl">
            Konten Pelopor
          </span>
        </h1>
        {deadline && (
          <ul className="mt-5 flex flex-wrap gap-1.5">
            <li>
              <LabelTag>{deadline.campaign.name}</LabelTag>
            </li>
            <li>
              <LabelTag className="bg-navy">
                Batas {formatDate(deadline.phase.end, { day: "numeric", month: "short" })}
              </LabelTag>
            </li>
          </ul>
        )}
        <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
          Pantau kampanye yang sedang berjalan dan jaga keseimbangan konten pekan ini.
        </p>
        {deadline && (
          <Suspense fallback={<div className="mt-8 h-16" aria-hidden />}>
            <HeroCountdown end={deadline.phase.end} phase={deadline.phase.name} />
          </Suspense>
        )}
      </div>

      <div aria-hidden className="relative order-first h-36 bg-teal-deep md:order-none md:h-auto">
        <ScallopEdge className="absolute inset-y-0 right-full hidden md:block" />
        <ArabesquePattern />
        <StarMedallion size={26} drop={28} className="absolute top-0 left-[12%] md:left-[34%] md:[--drop:0]" />
        <StarMedallion size={18} drop={64} className="absolute top-0 left-[24%] opacity-90 md:left-[56%]" />
        <StarMedallion size={22} drop={40} className="absolute top-0 left-[36%] md:left-[78%]" />
        <Rosette
          medallion
          hatch
          strokeWidth={0.7}
          className="animate-slow-spin absolute top-1/2 -right-12 size-44 -translate-y-1/2 md:right-auto md:left-0 md:size-56 md:-translate-x-1/2"
        />
        <Suspense>
          <HijriToday />
        </Suspense>
      </div>
    </section>
  );
}

async function HeroCountdown({ end, phase }: { end: string; phase: string }) {
  const days = daysBetween(todayISO(), end);
  if (days < 0) return null;
  return (
    <p className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="font-heading text-6xl leading-none font-extrabold tracking-tight text-navy tabular-nums">
        {days === 0 ? "Hari ini" : days}
      </span>
      <span className="text-sm text-foreground">
        {days > 0 && "hari lagi "}menuju batas akhir {phase},{" "}
        {formatDate(end, { day: "numeric", month: "long", year: "numeric" })}
      </span>
    </p>
  );
}

async function HijriToday() {
  const h = hijriParts(todayISO());
  return (
    <p className="absolute right-5 bottom-4 hidden font-serif text-lg text-ivory italic md:block">
      {h.day} {h.month} {h.year}
    </p>
  );
}

function TrackerShell({ campaign, children }: { campaign: Campaign; children?: ReactNode }) {
  return (
    <article className="card-lift animate-fade-up relative isolate overflow-hidden rounded-2xl bg-card p-6 ring-1 ring-gold/35 sm:p-8">
      <Ornament className="absolute -top-14 -right-14 -z-10 size-56" />
      <h3 className="text-2xl font-bold tracking-tight">{campaign.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{campaign.tone}</p>
      {children ?? <div className="mt-8 h-24" aria-hidden />}
    </article>
  );
}

const range = (p: Phase) =>
  p.start
    ? `${formatDate(p.start, { day: "numeric" })}–${formatDate(p.end, { day: "numeric", month: "long" })}`
    : `s.d. ${formatDate(p.end, { day: "numeric", month: "long" })}`;

async function CampaignTracker({ campaign }: { campaign: Campaign }) {
  const today = todayISO();
  const phases = campaign.phases!;
  const { current, next } = phaseStatus(phases, today);
  const target = current ? current.end : next?.start;
  const days = target ? daysBetween(today, target) : null;

  return (
    <TrackerShell campaign={campaign}>
      <div className="mt-8 flex flex-wrap items-end gap-x-6 gap-y-3">
        {days === null ? (
          <p className="font-heading text-2xl font-bold text-navy">Kampanye sudah selesai.</p>
        ) : (
          <>
            <p className="flex items-baseline gap-3">
              <span className="font-heading text-6xl leading-none font-extrabold tracking-tight text-navy tabular-nums">
                {days === 0 ? "Hari ini" : days}
              </span>
              {days > 0 && <span className="text-base font-medium text-muted-foreground">hari lagi</span>}
            </p>
            <p className="text-sm text-foreground">
              {current
                ? current.hard_deadline
                  ? `menuju batas akhir ${current.name}`
                  : `${current.name} berakhir`
                : `menuju fase ${next!.name}`}
            </p>
          </>
        )}
      </div>

      {current?.hard_deadline && (
        <p className="mt-5 inline-flex items-center gap-2 rounded-lg bg-amber px-3 py-2 text-sm font-semibold text-amber-foreground">
          <Lock className="size-4" aria-hidden />
          Batas keras: konten ajakan wajib tayang paling lambat{" "}
          {formatDate(current.end, { day: "numeric", month: "long", year: "numeric" })}
        </p>
      )}

      <ol className="mt-8 grid gap-3 sm:grid-cols-2">
        {phases.map((p) => {
          const state = p === current ? "Berjalan" : p.end < today ? "Selesai" : "Berikutnya";
          return (
            <li key={p.name} className="rounded-xl bg-canvas px-4 py-3 ring-1 ring-border">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">{p.name}</span>
                <Badge variant={state === "Berjalan" ? "default" : "outline"}>{state}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{range(p)}</p>
            </li>
          );
        })}
      </ol>

      {campaign.tiers && (
        <div className="mt-8">
          <h4 className="text-sm font-semibold text-navy">Paket donasi</h4>
          <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
            {campaign.tiers.map((t) => (
              <li key={t.label}>
                {t.label} <span className="font-semibold text-foreground tabular-nums">{t.amount}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </TrackerShell>
  );
}
