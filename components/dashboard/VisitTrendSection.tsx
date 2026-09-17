"use client";

import { useState } from "react";

import { VisitTrendChart } from "@/components/charts/VisitTrendChart";
import { Card } from "@/components/ui/Card";
import type { VisitTrendPoint } from "@/types";

type Granularity = "daily" | "hourly";

const GRANULARITY_OPTIONS: { value: Granularity; label: string }[] = [
  { value: "daily", label: "일별" },
  { value: "hourly", label: "시간별" },
];

interface VisitTrendSectionProps {
  daily: VisitTrendPoint[];
  hourly: VisitTrendPoint[];
}

export function VisitTrendSection({ daily, hourly }: VisitTrendSectionProps) {
  const [granularity, setGranularity] = useState<Granularity>("daily");
  const data = granularity === "daily" ? daily : hourly;

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-medium text-black/60 dark:text-white/60">방문 추이</h3>
        <div className="flex gap-1 rounded-lg border border-black/10 p-0.5 dark:border-white/10">
          {GRANULARITY_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setGranularity(option.value)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                granularity === option.value
                  ? "bg-black text-white dark:bg-white dark:text-black"
                  : "text-black/60 hover:bg-black/5 dark:text-white/60 dark:hover:bg-white/10"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <VisitTrendChart data={data} />
    </Card>
  );
}
