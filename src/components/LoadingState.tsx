import { Plane } from "lucide-react";

const STEPS = [
  "Searching real places…",
  "Reading recent travel notes…",
  "Designing your days…",
  "Tuning the budget…",
];

import { useEffect, useState } from "react";

export function LoadingState({ destination }: { destination: string }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 1800);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="mx-auto max-w-3xl py-12 text-center">
      <div className="mx-auto mb-6 inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent text-primary">
        <Plane className="h-6 w-6 animate-pulse" />
      </div>
      <h2 className="font-serif text-3xl text-foreground">Planning {destination}</h2>
      <p className="mt-2 min-h-[1.5rem] text-muted-foreground transition">{STEPS[step]}</p>

      <div className="mt-10 space-y-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-40 animate-pulse rounded-3xl border border-border bg-card/60"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
