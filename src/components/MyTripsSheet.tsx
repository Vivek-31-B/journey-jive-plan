import { X, Trash2, Compass } from "lucide-react";
import type { Trip } from "@/lib/trip.types";

interface Props {
  open: boolean;
  trips: Trip[];
  onClose: () => void;
  onOpen: (trip: Trip) => void;
  onDelete: (id: string) => void;
}

export function MyTripsSheet({ open, trips, onClose, onOpen, onDelete }: Props) {
  if (!open) return null;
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
        <h3 className="font-serif text-2xl text-foreground">My trips</h3>
        <p className="mt-1 text-sm text-muted-foreground">Saved on this device.</p>

        {trips.length === 0 ? (
          <div className="mt-12 text-center text-sm text-muted-foreground">
            <Compass className="mx-auto mb-3 h-6 w-6 opacity-50" />
            No trips saved yet. Plan one and hit save.
          </div>
        ) : (
          <ul className="mt-6 space-y-2">
            {trips.map((t) => (
              <li key={t.id} className="group flex items-center gap-2 rounded-2xl border border-border p-3">
                <button
                  className="flex-1 text-left"
                  onClick={() => {
                    onOpen(t);
                    onClose();
                  }}
                >
                  <p className="font-medium text-foreground">{t.params.destination}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.params.days} days · {t.params.style} · {t.currency}
                    {Math.round(t.totalBudget)}
                  </p>
                </button>
                <button
                  onClick={() => onDelete(t.id)}
                  className="rounded-full p-2 text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
