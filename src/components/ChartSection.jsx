import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function ChartSection({ trendData, loading }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-md dark:border-slate-800 dark:bg-slate-900 md:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold md:text-lg">30-Day Performance Trend</h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">Updated in real-time</span>
      </div>

      {loading ? (
        <div className="h-80 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      ) : (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b830" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12 }}
                label={{ value: "Date", position: "insideBottom", offset: -5 }}
              />
              <YAxis
                yAxisId="impressions"
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${Math.round(value / 1000)}k`}
                label={{ value: "Impressions", angle: -90, position: "insideLeft" }}
              />
              <YAxis
                yAxisId="clicks"
                orientation="right"
                tickLine={false}
                axisLine={false}
                label={{ value: "Clicks", angle: 90, position: "insideRight" }}
              />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #cbd5e1" }}
                formatter={(value, key) => {
                  if (key === "impressions") {
                    return [new Intl.NumberFormat("en-US").format(value), "Impressions"];
                  }
                  return [new Intl.NumberFormat("en-US").format(value), "Clicks"];
                }}
              />
              <Line
                yAxisId="impressions"
                type="monotone"
                dataKey="impressions"
                stroke="#0ea5e9"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5 }}
              />
              <Line
                yAxisId="clicks"
                type="monotone"
                dataKey="clicks"
                stroke="#6366f1"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default ChartSection;
