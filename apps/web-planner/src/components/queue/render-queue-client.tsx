"use client";

import { useState } from "react";
import { Check, CheckCircle2, Copy, Terminal } from "lucide-react";
import type { QueueJobSummary } from "@/lib/queue";
import { Ornament } from "@/components/ornament";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { pipelineInfo } from "@/lib/workflow";

export function RenderQueueClient({
  initial,
}: {
  initial: { pending: QueueJobSummary[]; completed: QueueJobSummary[]; examples: QueueJobSummary[] };
}) {
  const [pending, setPending] = useState(initial.pending);
  const [completed, setCompleted] = useState(initial.completed);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function copyCmd(job: QueueJobSummary) {
    const rel = `../../shared/jobs/${job.folder}/${job.file}`;
    const cmd = `cd apps/video-studio && npm run render:job ${rel}`;
    navigator.clipboard.writeText(cmd).then(() => {
      setCopiedId(job.file);
      setTimeout(() => setCopiedId((c) => (c === job.file ? null : c)), 2000);
    });
  }

  async function markCompleted(job: QueueJobSummary) {
    setError(null);
    setBusyId(job.job_id);
    try {
      const res = await fetch("/api/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_id: job.job_id }),
      });
      const json = await res.json();
      if (!res.ok) return setError(json.error ?? "Gagal memindahkan job.");
      setPending((p) => p.filter((x) => x.job_id !== job.job_id));
      setCompleted((c) => [{ ...job, folder: "completed" }, ...c]);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-12">
      {error && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <section aria-labelledby="pending-heading">
        <div className="mb-4 flex items-center justify-between border-t border-dotted border-gold pt-4">
          <h2 id="pending-heading" className="text-lg font-bold text-navy">
            Antrean siap render ({pending.length})
          </h2>
          <span className="text-xs text-muted-foreground">shared/jobs/pending/</span>
        </div>

        {pending.length === 0 ? (
          <div className="relative isolate overflow-hidden rounded-2xl bg-card px-6 py-10 ring-1 ring-gold/35">
            <Ornament hatch className="absolute top-1/2 -right-24 -z-10 size-60 -translate-y-1/2 opacity-25" />
            <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
              Belum ada job di antrean pending. Buka Planner, lengkapi kartu sampai status{" "}
              <strong className="text-foreground">Siap render</strong>, lalu tekan tombol{" "}
              <strong className="text-foreground">Ekspor job</strong>.
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {pending.map((job) => (
              <JobCard
                key={job.job_id}
                job={job}
                copied={copiedId === job.file}
                busy={busyId === job.job_id}
                onCopy={() => copyCmd(job)}
                onComplete={() => markCompleted(job)}
              />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="completed-heading">
        <div className="mb-4 flex items-center justify-between border-t border-dotted border-gold pt-4">
          <h2 id="completed-heading" className="text-lg font-bold text-navy">
            Selesai &amp; lolos QA ({completed.length})
          </h2>
          <span className="text-xs text-muted-foreground">shared/jobs/completed/</span>
        </div>
        {completed.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada job yang dipindahkan ke completed.</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {completed.map((job) => (
              <JobCard key={job.job_id} job={job} copied={copiedId === job.file} onCopy={() => copyCmd(job)} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="examples-heading">
        <div className="mb-4 flex items-center justify-between border-t border-dotted border-gold pt-4">
          <h2 id="examples-heading" className="text-lg font-bold text-navy">
            Template contoh pipeline ({initial.examples.length})
          </h2>
          <span className="text-xs text-muted-foreground">shared/jobs/examples/</span>
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {initial.examples.map((job) => (
            <JobCard key={job.file} job={job} copied={copiedId === job.file} onCopy={() => copyCmd(job)} />
          ))}
        </ul>
      </section>
    </div>
  );
}

function JobCard({
  job,
  copied,
  busy,
  onCopy,
  onComplete,
}: {
  job: QueueJobSummary;
  copied: boolean;
  busy?: boolean;
  onCopy: () => void;
  onComplete?: () => void;
}) {
  const pipe = pipelineInfo[job.pipeline_type as keyof typeof pipelineInfo];
  return (
    <li className="card-lift animate-fade-up relative isolate flex flex-col justify-between overflow-hidden rounded-2xl bg-card p-5 ring-1 ring-gold/35">
      <Ornament className="absolute -top-12 -right-12 -z-10 size-36 opacity-20" />
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-heading text-sm font-bold text-navy tabular-nums">{job.job_id}</span>
          <Badge variant={job.folder === "completed" ? "default" : "outline"}>
            {pipe ? pipe.label : job.pipeline_type}
          </Badge>
        </div>
        <p className="mt-3 text-base font-semibold text-foreground">{job.hook_3sec || "(Tanpa hook)"}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Tayang {job.publish_date || "-"} · {job.target_duration_sec} detik
          {job.campaign_tag ? ` · ${job.campaign_tag}` : ""}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
        <Button type="button" variant="outline" className="h-11 gap-2 px-4" onClick={onCopy}>
          {copied ? <Check className="size-4 text-primary" aria-hidden /> : <Terminal className="size-4" aria-hidden />}
          {copied ? "Perintah disalin" : "Salin perintah render"}
          <Copy className="size-3.5 opacity-60" aria-hidden />
        </Button>
        {onComplete && (
          <Button type="button" className="h-11 gap-2 px-4" disabled={busy} onClick={onComplete}>
            <CheckCircle2 className="size-4" aria-hidden />
            Lolos QA → Selesai
          </Button>
        )}
      </div>
    </li>
  );
}
