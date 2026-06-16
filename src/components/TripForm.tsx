import { useState } from "react";
import { Sparkles, Calendar, Wallet, Compass } from "lucide-react";
import type { TripParams, BudgetLevel, TravelStyle } from "@/lib/trip.types";

const INTERESTS = [
  "Food",
  "Culture",
  "History",
  "Nature",
  "Nightlife",
  "Art",
  "Adventure",
  "Shopping",
  "Architecture",
  "Beaches",
];

interface Props {
  onSubmit: (params: TripParams) => void;
  loading?: boolean;
}

export function TripForm({ onSubmit, loading }: Props) {
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState(4);
  const [budget, setBudget] = useState<BudgetLevel>("medium");
  const [style, setStyle] = useState<TravelStyle>("balanced");
  const [interests, setInterests] = useState<string[]>(["Food", "Culture"]);

  const toggleInterest = (i: string) =>
    setInterests((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;
    onSubmit({ destination: destination.trim(), days, budget, style, interests });
  };

  return (
    <form onSubmit={handle} className="space-y-7">
      <div>
        <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
          <Compass className="h-4 w-4 text-primary" /> Where to?
        </label>
        <input
          autoFocus
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="Lisbon, Tokyo, Marrakech…"
          className="w-full rounded-2xl border border-border bg-card px-5 py-4 text-lg shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div>
        <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
          <Calendar className="h-4 w-4 text-primary" /> Days
          <span className="ml-auto font-serif text-2xl text-primary">{days}</span>
        </label>
        <input
          type="range"
          min={1}
          max={7}
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="w-full accent-primary"
        />
        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
            <Wallet className="h-4 w-4 text-primary" /> Budget
          </label>
          <div className="flex gap-2">
            {(["low", "medium", "high"] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBudget(b)}
                className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium capitalize transition ${
                  budget === b
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
            <Sparkles className="h-4 w-4 text-primary" /> Pace
          </label>
          <div className="flex gap-2">
            {(["relaxed", "balanced", "packed"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStyle(s)}
                className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium capitalize transition ${
                  style === s
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-foreground/80">Interests</label>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => {
            const on = interests.includes(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => toggleInterest(i)}
                className={`rounded-full border px-4 py-1.5 text-sm transition ${
                  on
                    ? "border-primary bg-accent text-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40"
                }`}
              >
                {i}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !destination.trim()}
        className="group relative w-full overflow-hidden rounded-2xl bg-primary px-6 py-4 text-base font-medium text-primary-foreground shadow-lg shadow-primary/20 transition hover:shadow-xl disabled:opacity-50"
      >
        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          <Sparkles className="h-4 w-4" />
          {loading ? "Planning your trip…" : "Plan my trip"}
        </span>
      </button>
    </form>
  );
}
