import { Sun, CloudSun, Moon, Utensils, RefreshCw, ExternalLink } from "lucide-react";
import type { Activity, DayPlan, SlotKey } from "@/lib/trip.types";

const ICONS: Record<SlotKey, typeof Sun> = {
  morning: Sun,
  afternoon: CloudSun,
  evening: Moon,
};

const LABELS: Record<SlotKey, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
};

interface Props {
  plan: DayPlan;
  currency: string;
  onSwap: (slot: SlotKey) => void;
  onOpen: (slot: SlotKey, activity: Activity) => void;
  index: number;
}

export function DayCard({ plan, currency, onSwap, onOpen, index }: Props) {
  const slots: SlotKey[] = ["morning", "afternoon", "evening"];
  const dayTotal = slots.reduce((s, k) => s + (plan.slots[k]?.cost ?? 0), 0);

  return (
    <article
      className="animate-fade-up rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <header className="mb-5 flex items-baseline justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Day {plan.day}</p>
          <h3 className="font-serif text-2xl text-foreground">{plan.theme}</h3>
          <p className="mt-1 text-sm italic text-muted-foreground">{plan.vibe}</p>
        </div>
        <div className="shrink-0 rounded-full bg-accent px-3 py-1 text-sm text-accent-foreground">
          {currency}
          {Math.round(dayTotal)}
        </div>
      </header>

      <div className="space-y-3">
        {slots.map((slot) => {
          const act = plan.slots[slot];
          const Icon = ICONS[slot];
          const hasAlternates = (plan.alternates[slot]?.length ?? 0) > 0;
          return (
            <div
              key={slot}
              className="group flex items-start gap-3 rounded-2xl border border-transparent bg-background/50 p-3 transition hover:border-border hover:bg-background"
            >
              <button
                type="button"
                onClick={() => onOpen(slot, act)}
                className="flex flex-1 items-start gap-3 text-left"
              >
                <div className="mt-0.5 rounded-full bg-accent p-2 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {LABELS[slot]} · {act.time}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      · {currency}
                      {act.cost}
                    </span>
                  </div>
                  <p className="mt-0.5 font-medium leading-snug text-foreground">{act.title}</p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{act.rationale}</p>
                </div>
                {act.sourceUrl && (
                  <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
                )}
              </button>
              {hasAlternates && (
                <button
                  type="button"
                  onClick={() => onSwap(slot)}
                  title="Swap to another option"
                  className="rounded-full border border-border bg-card p-2 text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:border-primary hover:text-primary"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <footer className="mt-5 flex items-start gap-2 rounded-2xl bg-accent/40 px-4 py-3 text-sm">
        <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <span className="text-foreground/80">
          <span className="font-medium">Food tip — </span>
          {plan.foodTip}
        </span>
      </footer>
    </article>
  );
}
