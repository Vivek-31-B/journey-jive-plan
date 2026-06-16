import { X, RefreshCw, ExternalLink, Clock, Wallet } from "lucide-react";
import type { Activity, SlotKey } from "@/lib/trip.types";

interface Props {
  activity: Activity | null;
  slot: SlotKey | null;
  currency: string;
  onClose: () => void;
  onSwap: () => void;
  hasAlternates: boolean;
}

export function ActivityDrawer({ activity, slot, currency, onClose, onSwap, hasAlternates }: Props) {
  if (!activity || !slot) return null;
  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" />
      <div
        className="relative ml-auto h-full w-full max-w-md animate-fade-up overflow-y-auto bg-card p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-1.5 text-muted-foreground hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-xs uppercase tracking-widest text-muted-foreground">{slot} · {activity.category}</p>
        <h3 className="mt-1 font-serif text-3xl leading-tight text-foreground">{activity.title}</h3>

        <div className="mt-5 flex gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" /> {activity.time}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Wallet className="h-4 w-4" /> {currency}
            {activity.cost}
          </span>
        </div>

        <div className="mt-6 rounded-2xl bg-accent/40 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Why this</p>
          <p className="mt-1 text-foreground/90">{activity.rationale}</p>
        </div>

        {activity.sourceUrl && (
          <a
            href={activity.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            Read more <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}

        {hasAlternates && (
          <button
            onClick={() => {
              onSwap();
              onClose();
            }}
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-primary bg-card px-5 py-3 text-sm font-medium text-primary transition hover:bg-accent"
          >
            <RefreshCw className="h-4 w-4" /> Swap for an alternative
          </button>
        )}
      </div>
    </div>
  );
}
