"use client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function SalesChart({ data }: { data: { date: string; total: number }[] }) {
  return (
    <div className="border rounded p-4 h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" fontSize={12} />
          <YAxis fontSize={12} />
          <Tooltip />
          <Line type="monotone" dataKey="total" stroke="hsl(340 45% 35%)" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
