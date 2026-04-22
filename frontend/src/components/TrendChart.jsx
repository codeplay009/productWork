import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

export default function TrendChart({ title, subtitle, data, color }) {
  return (
    <section className="chart-panel">
      <div className="section-copy">
        <p className="eyebrow">{title}</p>
        <h3>{subtitle}</h3>
      </div>

      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(18, 38, 32, 0.12)" />
            <XAxis dataKey="label" stroke="#305449" />
            <YAxis allowDecimals={false} stroke="#305449" />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
