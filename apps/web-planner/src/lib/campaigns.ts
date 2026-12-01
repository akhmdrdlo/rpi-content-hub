import data from "../../../../shared/data/campaigns.json";

export type Phase = { name: string; start?: string; end: string; hard_deadline?: boolean };
export type Campaign = {
  tag: string;
  name: string;
  pillar: "fundraising" | "dakwah";
  tone: string;
  phases?: Phase[];
  tiers?: { label: string; amount: string }[];
  cadence?: { per_week: [number, number]; preferred_slots?: string[]; duration_sec?: [number, number] };
};

export const campaigns = data as Campaign[];

// ISO date strings compare correctly as plain strings.
export function phaseStatus(phases: Phase[], today: string) {
  const current = phases.find((p) => (!p.start || p.start <= today) && today <= p.end);
  const next = phases.find((p) => p.start && p.start > today);
  return { current, next };
}

/** Campaign markers for a single calendar day. */
export function markersFor(iso: string, list: Campaign[] = campaigns) {
  return list.flatMap((c) =>
    (c.phases ?? []).flatMap((p) => {
      if (p.hard_deadline && iso === p.end)
        return [{ label: `Batas ${p.name}`, title: `${c.name}: batas akhir ${p.name}`, locked: true }];
      if (p.start && p.start <= iso && iso <= p.end)
        return [{ label: p.name, title: `${c.name}: ${p.name}`, locked: false }];
      return [];
    }),
  );
}
