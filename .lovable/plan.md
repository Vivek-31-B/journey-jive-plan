# Wanderly — AI Trip Planner (18-hour Buildathon MVP)

## Partner tools we'll integrate

| Partner | Role in app |
|---|---|
| **Lovable** | Build platform + Lovable AI Gateway (Gemini) for itinerary generation |
| **Tavily** | Real-time web search to ground itineraries in actual places, hours, tips |
| **Just Videos** | AI-generated trip teaser video (demo finale, shareable) |

Skipped (unrelated to travel): Geodo (sales), GiraffyReach (outreach), CallFort (voice), Pipecode (consultancy), Featherless AI (redundant with Lovable AI).

## Concept

*"Plan a 1–7 day trip in under 60 seconds — grounded in real places, ending with an AI-generated trip teaser video."*

User flow:
1. Enter destination, days (1–7), budget (low/med/high), style (relaxed/balanced/packed), interests.
2. Loading screen with skeleton day cards.
3. Day-by-day itinerary (morning / afternoon / evening, daily cost, vibe).
4. Tap a slot → detail drawer (time, cost, why it was picked, source link).
5. Swap a single activity instantly.
6. Save to "My Trips" (localStorage), download as PDF, or generate teaser video.

## Decisions on your open questions

### 1. Itinerary engine — Tavily + Lovable AI (confirmed)
Server function runs Tavily search first (top attractions, food tips, weather for the month), then passes those snippets as grounding context to Lovable AI (`google/gemini-3-flash-preview`) with a strict JSON output schema. Sources from Tavily are stored on each activity so the detail drawer can link back to a real page.

### 2. Swap action — **Pre-generated alternates (cycle)**

**Why this choice for an 18-hour hackathon demo:**

- **Demo reliability**: a live AI call during the judges' demo is a single point of failure (network blip, rate limit, cold start). Cycling pre-generated alternates is instant and 100% deterministic.
- **Cost & latency**: one upfront generation produces the full plan + 2 alternates per slot in a single structured call (~3–5 s once). Each subsequent swap is 0 ms and 0 tokens. Live regeneration would cost an extra API call every tap.
- **Perceived "magic" is the same**: judges see a tap → instant new activity with a smooth fade. They can't tell whether it came from cache or a fresh model call.
- **Implementation cost**: extend the JSON schema with `alternates: [Activity, Activity]` per slot. The swap handler is a 5-line array rotation in React state. No second endpoint, no loading skeleton inside a card, no error state to design.

If we finish early (>2 h buffer), we add a "✨ Regenerate with AI" secondary button that does a live call — gets us the best of both.

### 3. Persistence — localStorage + PDF export

You're right, "persistence" was vague. Here's exactly what we'll do:

- **No login, no cloud database.** Trips live in the browser's `localStorage` under a single key (`wanderly.trips`). Works offline, survives refresh, zero backend work.
- **"My Trips" drawer** in the header lists saved trips with destination + dates. Click to reopen, swipe/X to delete.
- **"Save trip" button** on the results page appends the current itinerary (params + generated days + chosen alternates) to localStorage.
- **"Download PDF" button** generates a printable itinerary client-side using `@react-pdf/renderer` (no server roundtrip): cover page (destination, dates, total budget) + one page per day with morning/afternoon/evening blocks and food tip. Saves as `Wanderly-{Destination}-{Days}d.pdf`.
- **Trade-offs**: trips don't sync across devices and are lost if the user clears site data. For a hackathon demo, this is the right call — no auth UI, no DB schema, no RLS, ships in ~1 h instead of ~3 h.

### 4. Just Videos — core demo finale (confirmed)
Big "Generate trip teaser 🎬" button below the itinerary. Server function POSTs a prompt assembled from the trip summary, polls for completion, returns the video URL, embeds it in a modal with download/share. Graceful fallback: if the call fails or exceeds 60 s, show a static "share card" image and a toast.

## Screens

1. **Input screen** — split layout: form on the left (desktop) / full-screen (mobile), hero illustration on the right.
2. **Loading state** — animated copy ("Searching real places in {destination}…" → "Designing your days…") with skeleton day cards.
3. **Results screen** — sticky summary bar (destination, days, total estimated budget) + Day 1…N cards + actions (Save, Download PDF, Generate teaser).
4. **Activity detail drawer** — title, time, cost, rationale, Tavily source link, Swap button.
5. **My Trips drawer** — list of saved trips.
6. **Video modal** — embedded teaser with download/share.

## Architecture

```text
React UI (TanStack Start)
  │
  ├─ POST /generate-trip  (createServerFn)
  │     ├─ Tavily search × 3 (attractions, food, weather)
  │     └─ Lovable AI (Gemini) with JSON schema:
  │          days[].morning|afternoon|evening
  │            ├─ activity, time, cost, rationale, sourceUrl
  │            └─ alternates: [Activity, Activity]  ← for swaps
  │
  ├─ POST /teaser-video   (createServerFn)
  │     └─ Just Videos API (prompt = trip summary)
  │
  ├─ localStorage         (My Trips)
  └─ @react-pdf/renderer  (client-side PDF export)
```

Secrets in Lovable Cloud: `TAVILY_API_KEY`, `JUST_VIDEOS_API_KEY`. `LOVABLE_API_KEY` is auto-provisioned.

## Design

Warm, calm "premium planner" aesthetic.
- Background `#FAF8F5` (sand), accent `#0C5D62` (deep teal), ink `#1B1B1F`.
- Headings: Instrument Serif. Body: Work Sans.
- Rounded-2xl cards, generous spacing, Lucide icons (sun/moon/utensils/landmark).
- Subtle fade + slide-up animation as day cards mount.

## 18-hour build timeline

| Hours | Work |
|---|---|
| 0–2 | Enable Lovable Cloud, store `TAVILY_API_KEY` + `JUST_VIDEOS_API_KEY`, design tokens, base layout. |
| 2–6 | Input form, results layout, day-card + slot components, drawer, loading skeleton (with sample data). |
| 6–10 | `generate-trip` server fn: Tavily wrapper + Lovable AI structured output (includes alternates). Wire UI. |
| 10–12 | Swap interaction (cycle alternates) + total-budget rollup + error/empty states. |
| 12–14 | localStorage save/load + "My Trips" drawer + PDF export via `@react-pdf/renderer`. |
| 14–16 | Just Videos integration + modal + fallback share card. |
| 16–17 | Polish: typography, spacing, animations, mobile QA. |
| 17–18 | Demo rehearsal (Jaipur, 4 days, balanced, mid budget, food+culture). Record backup screen capture. |

## Out of scope

Auth/login, real bookings, multi-city, group collab, live maps, hotel comparison, chatbot, cloud sync.

## Stretch (only if ahead)

- Live "✨ Regenerate with AI" swap button alongside the cycle swap.
- Weather chip per day from Tavily.
- Shareable read-only trip link (would require Cloud — defer).
