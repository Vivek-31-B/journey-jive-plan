import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { toast, Toaster } from "sonner";
import { ArrowLeft, BookmarkPlus, Download, Film, FolderHeart, Sparkles } from "lucide-react";

import { generateTrip, generateTeaserVideo } from "@/lib/trip.functions";
import type { Activity, SlotKey, Trip, TripParams } from "@/lib/trip.types";
import { deleteTrip, getSavedTrips, saveTrip } from "@/lib/storage";
import { downloadTripPdf } from "@/lib/trip-pdf";

import { TripForm } from "@/components/TripForm";
import { DayCard } from "@/components/DayCard";
import { LoadingState } from "@/components/LoadingState";
import { ActivityDrawer } from "@/components/ActivityDrawer";
import { MyTripsSheet } from "@/components/MyTripsSheet";
import { VideoModal } from "@/components/VideoModal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Wanderly · AI trip planner" },
      {
        name: "description",
        content:
          "Tell us where, how long, and the vibe — Wanderly drafts a day-by-day itinerary grounded in real places, with swaps, a budget rollup, a PDF, and a teaser video.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const router = useRouter();
  const generate = useServerFn(generateTrip);
  const video = useServerFn(generateTeaserVideo);

  const [trip, setTrip] = useState<Trip | null>(null);
  const [savedTrips, setSavedTrips] = useState<Trip[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [drawer, setDrawer] = useState<{ slot: SlotKey; activity: Activity; dayIdx: number } | null>(null);
  const [videoState, setVideoState] = useState<{
    open: boolean;
    loading: boolean;
    url: string | null;
    error?: string;
    prompt: string;
  }>({ open: false, loading: false, url: null, prompt: "" });

  useEffect(() => {
    setSavedTrips(getSavedTrips());
  }, []);

  const mutation = useMutation({
    mutationFn: (params: TripParams) => generate({ data: params }),
    onSuccess: (t) => {
      setTrip(t);
      router.invalidate();
    },
    onError: (e: unknown) => {
      const msg = e instanceof Error ? e.message : "Something went wrong";
      toast.error(msg.includes("429") ? "Rate limit hit — try again in a moment." : msg);
    },
  });

  const handleSave = () => {
    if (!trip) return;
    saveTrip(trip);
    setSavedTrips(getSavedTrips());
    toast.success("Saved to My Trips");
  };

  const handleDelete = (id: string) => {
    deleteTrip(id);
    setSavedTrips(getSavedTrips());
  };

  const handlePdf = async () => {
    if (!trip) return;
    try {
      await downloadTripPdf(trip);
    } catch {
      toast.error("Couldn't generate PDF");
    }
  };

  const handleSwap = (dayIdx: number, slot: SlotKey) => {
    setTrip((prev) => {
      if (!prev) return prev;
      const days = prev.days.map((d, i) => {
        if (i !== dayIdx) return d;
        const alts = d.alternates[slot];
        if (!alts || alts.length === 0) return d;
        const current = d.slots[slot];
        const [next, ...rest] = alts;
        return {
          ...d,
          slots: { ...d.slots, [slot]: next },
          alternates: { ...d.alternates, [slot]: [...rest, current] },
        };
      });
      const totalBudget = days.reduce(
        (s, d) => s + d.slots.morning.cost + d.slots.afternoon.cost + d.slots.evening.cost,
        0,
      );
      return { ...prev, days, totalBudget };
    });
  };

  const handleTeaser = async () => {
    if (!trip) return;
    const highlights = trip.days.flatMap((d) => [d.slots.morning.title, d.slots.afternoon.title]);
    setVideoState({ open: true, loading: true, url: null, prompt: "" });
    try {
      const res = await video({
        data: { destination: trip.params.destination, days: trip.params.days, highlights },
      });
      setVideoState({
        open: true,
        loading: false,
        url: res.videoUrl,
        prompt: res.prompt,
        error: res.error,
      });
    } catch (e) {
      setVideoState({
        open: true,
        loading: false,
        url: null,
        prompt: "",
        error: e instanceof Error ? e.message : "Failed",
      });
    }
  };

  const heroVisible = !trip && !mutation.isPending;
  const drawerActivity = drawer?.activity ?? null;
  const drawerSlot = drawer?.slot ?? null;
  const drawerHasAlts = useMemo(() => {
    if (!trip || !drawer) return false;
    return (trip.days[drawer.dayIdx]?.alternates[drawer.slot]?.length ?? 0) > 0;
  }, [trip, drawer]);

  return (
    <div className="min-h-screen">
      <Toaster richColors position="top-center" />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <button
          className="flex items-center gap-2"
          onClick={() => {
            setTrip(null);
            mutation.reset();
          }}
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-serif text-xl">Wanderly</span>
        </button>
        <button
          onClick={() => setSheetOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm hover:border-primary/40"
        >
          <FolderHeart className="h-3.5 w-3.5" /> My trips
          {savedTrips.length > 0 && (
            <span className="ml-1 rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground">
              {savedTrips.length}
            </span>
          )}
        </button>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        {heroVisible && (
          <section className="grid items-start gap-10 pt-6 md:grid-cols-2 md:gap-16 md:pt-16">
            <div className="animate-fade-up">
              <p className="text-xs uppercase tracking-widest text-primary">AI trip planner</p>
              <h1 className="mt-3 font-serif text-5xl leading-[1.05] text-foreground sm:text-6xl">
                Plan a trip you'll actually take.
              </h1>
              <p className="mt-5 max-w-md text-lg text-muted-foreground">
                Tell us the destination, the days, and the vibe. Wanderly drafts a day-by-day plan
                grounded in real places — swap anything you don't love.
              </p>

              <div className="mt-8 grid max-w-md grid-cols-3 gap-3 text-xs text-muted-foreground">
                <div className="rounded-2xl border border-border bg-card p-3">
                  <p className="font-serif text-xl text-foreground">1–7</p>
                  days
                </div>
                <div className="rounded-2xl border border-border bg-card p-3">
                  <p className="font-serif text-xl text-foreground">3</p>
                  slots / day
                </div>
                <div className="rounded-2xl border border-border bg-card p-3">
                  <p className="font-serif text-xl text-foreground">∞</p>
                  swaps
                </div>
              </div>
            </div>

            <div className="animate-fade-up rounded-3xl border border-border bg-card/60 p-6 shadow-sm backdrop-blur sm:p-8">
              <TripForm onSubmit={(p) => mutation.mutate(p)} loading={mutation.isPending} />
            </div>
          </section>
        )}

        {mutation.isPending && <LoadingState destination={mutation.variables?.destination ?? ""} />}

        {trip && !mutation.isPending && (
          <section className="pt-4">
            <button
              onClick={() => {
                setTrip(null);
                mutation.reset();
              }}
              className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Plan another trip
            </button>

            <div className="sticky top-2 z-30 mb-6 flex flex-wrap items-center gap-3 rounded-3xl border border-border bg-card/85 p-4 shadow-sm backdrop-blur">
              <div className="flex-1">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  {trip.params.days} days · {trip.params.style} · {trip.params.budget} budget
                </p>
                <h2 className="font-serif text-2xl leading-tight text-foreground sm:text-3xl">
                  {trip.params.destination}
                </h2>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Est. total</p>
                <p className="font-serif text-2xl text-primary">
                  {trip.currency}
                  {Math.round(trip.totalBudget)}
                </p>
              </div>
              <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                <button
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm hover:border-primary/40"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" /> Save
                </button>
                <button
                  onClick={handlePdf}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm hover:border-primary/40"
                >
                  <Download className="h-3.5 w-3.5" /> PDF
                </button>
                <button
                  onClick={handleTeaser}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-sm text-primary-foreground hover:opacity-90"
                >
                  <Film className="h-3.5 w-3.5" /> Teaser
                </button>
              </div>
            </div>

            {trip.summary && (
              <p className="mb-6 max-w-3xl text-base text-muted-foreground">{trip.summary}</p>
            )}

            <div className="grid gap-5">
              {trip.days.map((d, i) => (
                <DayCard
                  key={d.day}
                  plan={d}
                  index={i}
                  currency={trip.currency}
                  onSwap={(slot) => handleSwap(i, slot)}
                  onOpen={(slot, activity) => setDrawer({ slot, activity, dayIdx: i })}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <ActivityDrawer
        activity={drawerActivity}
        slot={drawerSlot}
        currency={trip?.currency ?? "$"}
        hasAlternates={drawerHasAlts}
        onClose={() => setDrawer(null)}
        onSwap={() => drawer && handleSwap(drawer.dayIdx, drawer.slot)}
      />

      <MyTripsSheet
        open={sheetOpen}
        trips={savedTrips}
        onClose={() => setSheetOpen(false)}
        onOpen={(t) => setTrip(t)}
        onDelete={handleDelete}
      />

      <VideoModal
        open={videoState.open}
        loading={videoState.loading}
        videoUrl={videoState.url}
        error={videoState.error}
        prompt={videoState.prompt}
        destination={trip?.params.destination ?? ""}
        onClose={() => setVideoState((v) => ({ ...v, open: false }))}
      />
    </div>
  );
}
