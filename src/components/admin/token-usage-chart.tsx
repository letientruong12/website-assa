"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TokenDay } from "@/lib/admin-metrics";
import { Hint } from "@/components/ui/hint";

export function TokenUsageChart({ data }: { data: TokenDay[] }) {
  if (data.length === 0) {
    return (
      <Hint variant="warm" className="mt-2 text-sm">
        Chưa có dữ liệu <strong>usage_logs</strong> trong khung thời gian này — chạy vài request AI hoặc kiểm tra
        migration bảng.
      </Hint>
    );
  }

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="tokFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            tick={{ fill: "#71717a", fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: "#3f3f46" }}
          />
          <YAxis
            tick={{ fill: "#71717a", fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: "#3f3f46" }}
            width={56}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#18181b",
              border: "1px solid #3f3f46",
              borderRadius: "8px",
              fontSize: "12px",
            }}
            labelStyle={{ color: "#a1a1aa" }}
            formatter={(value) => {
              const n = typeof value === "number" ? value : Number(value ?? 0);
              return [`${Number.isFinite(n) ? n.toLocaleString() : "0"} token (ước lượng)`, "Tiêu thụ"];
            }}
          />
          <Area
            type="monotone"
            dataKey="tokens"
            stroke="#a78bfa"
            strokeWidth={2}
            fill="url(#tokFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
