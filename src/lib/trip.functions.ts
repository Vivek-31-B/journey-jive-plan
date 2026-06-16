import { createServerFn } from "@tanstack/react-start";
import { generateText, Output } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";
import type { Trip, TripParams } from "./trip.types";

const ActivitySchema = z.object({
  title: z.string(),
  time: z.string(),
  cost: z.number(),
  category: z.string(),
  rationale: z.string(),
  sourceUrl: z.string().optional(),
});

const TripSchema = z.object({
  summary: z.string(),
  currency: z.string(),
  totalBudget: z.number(),
  days: z.array(
    z.object({
      day: z.number(),
      theme: z.string(),
      foodTip: z.string(),
      vibe: z.string(),
      slots: z.object({
        morning: ActivitySchema,
        afternoon: ActivitySchema,
        evening: ActivitySchema,
      }),
      alternates: z.object({
        morning: z.array(ActivitySchema).length(2),
        afternoon: z.array(ActivitySchema).length(2),
        evening: z.array(ActivitySchema).length(2),
      }),
    }),
  ),
});

const ParamsSchema = z.object({
  destination: z.string().min(1).max(80),
  days: z.number().int().min(1).max(7),
  budget: z.enum(["low", "medium", "high"]),
  style: z.enum(["relaxed", "balanced", "packed"]),
  interests: z.array(z.string()).max(10),
});

async function tavilySearch(query: string, apiKey: string): Promise<string> {
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        search_depth: "basic",
        max_results: 5,
        include_answer: true,
      }),
    });
    if (!res.ok) return "";
    const data = (await res.json()) as {
      answer?: string;
      results?: Array<{ title: string; url: string; content: string }>;
    };
    const snippets = (data.results ?? [])
      .map((r) => `- ${r.title} (${r.url}): ${r.content.slice(0, 220)}`)
      .join("\n");
    return [data.answer ? `Summary: ${data.answer}` : "", snippets].filter(Boolean).join("\n");
  } catch {
    return "";
  }
}

export const generateTrip = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ParamsSchema.parse(input))
  .handler(async ({ data }): Promise<Trip> => {
    const lovableKey = process.env.LOVABLE_API_KEY;
    if (!lovableKey) throw new Error("Missing LOVABLE_API_KEY");
    const tavilyKey = process.env.TAVILY_API_KEY;

    const params: TripParams = data;

    let grounding = "";
    if (tavilyKey) {
      const [attractions, food, tips] = await Promise.all([
        tavilySearch(
          `Top attractions and things to do in ${params.destination} for a ${params.days}-day ${params.style} trip focused on ${params.interests.join(", ") || "general sightseeing"}`,
          tavilyKey,
        ),
        tavilySearch(`Best local food and restaurants in ${params.destination} with typical prices`, tavilyKey),
        tavilySearch(`Travel tips, weather, and best times to visit ${params.destination}`, tavilyKey),
      ]);
      grounding = [
        attractions && `### Attractions\n${attractions}`,
        food && `### Food\n${food}`,
        tips && `### Tips\n${tips}`,
      ]
        .filter(Boolean)
        .join("\n\n");
    }

    const budgetGuide = {
      low: "shoestring (hostels, street food, free attractions)",
      medium: "mid-range (3-star hotels, casual restaurants, paid attractions)",
      high: "premium (boutique hotels, fine dining, private experiences)",
    }[params.budget];

    const styleGuide = {
      relaxed: "2 activities per day max, long meals, lots of downtime",
      balanced: "3 activities per day with breathing room between them",
      packed: "3-4 activities per day, optimized for seeing as much as possible",
    }[params.style];

    const prompt = `Plan a ${params.days}-day trip to ${params.destination}.
Budget: ${params.budget} — ${budgetGuide}.
Travel style: ${params.style} — ${styleGuide}.
Interests: ${params.interests.join(", ") || "general"}.

${grounding ? `Use these real, current sources to ground every activity in real places. Prefer named venues from these snippets and include the matching sourceUrl when available:\n\n${grounding}\n\n` : ""}For each day produce a theme, a one-line vibe, a food tip, and three slots (morning, afternoon, evening). Each slot has a single chosen activity and exactly 2 alternates the user can swap to (same time block, similar cost, different vibe). Costs are per-person in a single currency consistent across the whole trip. totalBudget is the sum across all slots and days (lodging excluded). Keep titles to real specific places where possible, not generic categories.`;

    const gateway = createLovableAiGatewayProvider(lovableKey);

    const { experimental_output } = await generateText({
      model: gateway("google/gemini-3-flash-preview"),
      experimental_output: Output.object({ schema: TripSchema }),
      prompt,
    });

    const trip: Trip = {
      id: `trip_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      createdAt: Date.now(),
      params,
      ...experimental_output,
    };
    return trip;
  });

const VideoParamsSchema = z.object({
  destination: z.string(),
  days: z.number(),
  highlights: z.array(z.string()).max(8),
});

export const generateTeaserVideo = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => VideoParamsSchema.parse(input))
  .handler(async ({ data }): Promise<{ videoUrl: string | null; prompt: string; error?: string }> => {
    const apiKey = process.env.JUST_VIDEOS_API_KEY;
    const prompt = `Cinematic 8-second travel teaser for a ${data.days}-day trip to ${data.destination}. Sweeping shots of: ${data.highlights.slice(0, 5).join(", ")}. Warm golden hour lighting, handheld documentary style, no on-screen text.`;

    if (!apiKey) {
      return { videoUrl: null, prompt, error: "Video generation not configured" };
    }

    try {
      const res = await fetch("https://api.justvideos.ai/v1/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ prompt, duration: 8 }),
      });
      if (!res.ok) {
        return { videoUrl: null, prompt, error: `Video API returned ${res.status}` };
      }
      const json = (await res.json()) as { video_url?: string; url?: string };
      return { videoUrl: json.video_url ?? json.url ?? null, prompt };
    } catch (e) {
      return { videoUrl: null, prompt, error: e instanceof Error ? e.message : "Video API failed" };
    }
  });
