"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { COLORS } from "@/lib/utlis/constants";
import { DynamicChartProps } from "@/lib/utlis/interfaces";

export function DynamicChart({ chart }: DynamicChartProps) {
  const { type, title, data, xKey, yKey } = chart;
  console.log(yKey, xKey);

  return (
    <div className="w-full p-5 bg-[#13131f] border border-[#1e1e2e] rounded-[14px] box-border">
      <p className="text-[13px] font-semibold text-[#9997b3] m-0 mb-4 uppercase tracking-[0.08em]">
        {title}
      </p>

      <div className="h-70 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {type === "bar" ? (
            <BarChart
              data={data}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
              <XAxis dataKey={xKey} tick={{ fill: "#6b6a7a", fontSize: 12 }} />
              <YAxis tick={{ fill: "#6b6a7a", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: "#13131f",
                  border: "1px solid #2a2a3e",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "#e8e6e0" }}
                itemStyle={{ color: "#7c6af7" }}
              />
              <Bar dataKey={yKey} fill="#7c6af7" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : type === "line" ? (
            <LineChart
              data={data}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
              <XAxis dataKey={xKey} tick={{ fill: "#6b6a7a", fontSize: 12 }} />
              <YAxis tick={{ fill: "#6b6a7a", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: "#13131f",
                  border: "1px solid #2a2a3e",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "#e8e6e0" }}
                itemStyle={{ color: "#7c6af7" }}
              />
              <Line
                type="monotone"
                dataKey={yKey}
                stroke="#7c6af7"
                strokeWidth={2}
                dot={{ fill: "#7c6af7", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          ) : (
            <PieChart>
              <Pie
                data={data}
                dataKey={yKey}
                nameKey={xKey}
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, percent }) =>
                  `${name} ${(percent ? percent * 100 : 0).toFixed(0)}%`
                }
                labelLine={{ stroke: "#2a2a3e" }}
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "#13131f",
                  border: "1px solid #2a2a3e",
                  borderRadius: "8px",
                }}
                itemStyle={{ color: "#e8e6e0" }}
              />
              <Legend
                wrapperStyle={{
                  fontSize: "12px",
                  color: "#6b6a7a",
                  paddingTop: "10px",
                }}
              />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
