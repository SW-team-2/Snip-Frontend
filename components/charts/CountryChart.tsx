"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { CountryStat } from "@/types";

interface CountryChartProps {
  data: CountryStat[];
}

export function CountryChart({ data }: CountryChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" className="stroke-black/10 dark:stroke-white/10" />
        <XAxis type="number" fontSize={12} />
        <YAxis type="category" dataKey="country" fontSize={12} width={80} />
        <Tooltip />
        <Bar dataKey="visits" fill="#2563eb" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
