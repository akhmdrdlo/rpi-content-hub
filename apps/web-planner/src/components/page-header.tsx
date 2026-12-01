import { LabelTag } from "@/components/brand/label-tag";

/**
 * Editorial page header: dotted gold hairline, small numbered label, display title
 * with an optional serif accent word, and optional solid green tags.
 */
export function PageHeader({
  title,
  description,
  no,
  accent,
  tags,
}: {
  title: string;
  description: string;
  /** e.g. "02" renders "No. 02 · {title}" */
  no?: string;
  /** Rendered after the title in Cormorant italic. Keep to one or two words. */
  accent?: string;
  tags?: string[];
}) {
  return (
    <header className="animate-fade-up mb-12 max-w-2xl border-t border-dotted border-gold pt-4">
      {no && (
        <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase tabular-nums">
          No. {no} <span aria-hidden>·</span> {title}
        </p>
      )}
      <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
        {accent && <span className="font-serif font-medium italic tracking-normal text-primary"> {accent}</span>}
      </h1>
      {tags && tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <li key={t}>
              <LabelTag>{t}</LabelTag>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">{description}</p>
    </header>
  );
}
