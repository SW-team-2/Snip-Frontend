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

import type { ReferrerStat } from "@/types";

interface ReferrerChartProps {
  data: ReferrerStat[];
}

export function ReferrerChart({ data }: ReferrerChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-black/10 dark:stroke-white/10" />
        <XAxis dataKey="referrer" fontSize={12} />
        <YAxis fontSize={12} />
        <Tooltip />
        <Bar dataKey="visits" fill="#2563eb" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
