import { KeyRound } from "lucide-react";

const DEFAULT =
  "Kunci ANTHROPIC_API_KEY belum diisi. Salin apps/web-planner/.env.example menjadi .env.local, isi kuncinya, lalu jalankan ulang server.";

/** Calm inline notice for a 503 from the AI endpoints (key missing or rejected). */
export function AiNotice({ message = DEFAULT }: { message?: string }) {
  return (
    <div role="status" className="flex gap-3 rounded-xl bg-secondary p-4 text-sm leading-relaxed text-secondary-foreground">
      <KeyRound aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div>
        <p className="font-semibold">Fitur AI belum aktif</p>
        <p className="mt-1 break-words">{message}</p>
      </div>
    </div>
  );
}
