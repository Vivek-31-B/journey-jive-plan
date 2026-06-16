export type BudgetLevel = "low" | "medium" | "high";
export type TravelStyle = "relaxed" | "balanced" | "packed";
export type SlotKey = "morning" | "afternoon" | "evening";

export interface Activity {
  title: string;
  time: string;
  cost: number;
  category: string;
  rationale: string;
  sourceUrl?: string;
}

export interface DaySlots {
  morning: Activity;
  afternoon: Activity;
  evening: Activity;
}

export interface DayPlan {
  day: number;
  theme: string;
  foodTip: string;
  vibe: string;
  slots: DaySlots;
  alternates: {
    morning: Activity[];
    afternoon: Activity[];
    evening: Activity[];
  };
}

export interface TripParams {
  destination: string;
  days: number;
  budget: BudgetLevel;
  style: TravelStyle;
  interests: string[];
}

export interface Trip {
  id: string;
  createdAt: number;
  params: TripParams;
  summary: string;
  totalBudget: number;
  currency: string;
  days: DayPlan[];
}
