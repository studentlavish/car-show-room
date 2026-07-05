import React from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";
import { analyticsApi } from "../lib/api";
import { TrendingUp, Calendar, BarChart3, PieChart as PieIcon } from "lucide-react";

const chartTheme = {
  grid: "#1E293B",
  axis: "#64748B",
  tooltipBg: "#0B1120",
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-[#0B1120]/95 backdrop-blur-xl border border-white/10 px-3 py-2 shadow-xl text-xs">
      <div className="text-slate-400 mb-1">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-white">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="capitalize">{p.dataKey}:</span>
          <span className="font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

const ChartCard = ({ title, subtitle, icon: Icon, children, delay = 0, testid }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    className="glass rounded-2xl p-6"
    data-testid={testid}
  >
    <div className="flex items-center gap-3 mb-6">
      <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
        <Icon className="w-4 h-4 text-blue-400" />
      </div>
      <div>
        <h3 className="text-white font-semibold tracking-tight">{title}</h3>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>
    </div>
    <div className="h-72">{children}</div>
  </motion.div>
);

const Analytics = () => {
  const { data, isLoading } = useQuery({ queryKey: ["analytics"], queryFn: analyticsApi.overview });

  if (isLoading) return <div className="text-slate-500">Loading analytics…</div>;

  return (
    <div className="space-y-6" data-testid="analytics-page">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Daily Vehicle Flow" subtitle="Last 7 days · entries vs exits" icon={BarChart3} testid="chart-daily">
          <ResponsiveContainer>
            <BarChart data={data.daily}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
              <XAxis dataKey="label" stroke={chartTheme.axis} fontSize={11} />
              <YAxis stroke={chartTheme.axis} fontSize={11} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(37,99,235,0.05)" }} />
              <Bar dataKey="entries" fill="#2563EB" radius={[6, 6, 0, 0]} />
              <Bar dataKey="exits" fill="#64748B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Weekly Trend" subtitle="Last 8 weeks" icon={TrendingUp} delay={0.1} testid="chart-weekly">
          <ResponsiveContainer>
            <LineChart data={data.weekly}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
              <XAxis dataKey="label" stroke={chartTheme.axis} fontSize={11} />
              <YAxis stroke={chartTheme.axis} fontSize={11} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="entries" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3, fill: "#2563EB" }} />
              <Line type="monotone" dataKey="exits" stroke="#94A3B8" strokeWidth={2.5} dot={{ r: 3, fill: "#94A3B8" }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Overview" subtitle="Last 6 months" icon={Calendar} delay={0.2} testid="chart-monthly">
          <ResponsiveContainer>
            <BarChart data={data.monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
              <XAxis dataKey="label" stroke={chartTheme.axis} fontSize={11} />
              <YAxis stroke={chartTheme.axis} fontSize={11} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(37,99,235,0.05)" }} />
              <Bar dataKey="entries" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="exits" fill="#1E40AF" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Status Distribution" subtitle="Current vehicle status" icon={PieIcon} delay={0.3} testid="chart-distribution">
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={data.distribution}
                dataKey="value"
                nameKey="name"
                cx="50%" cy="50%"
                innerRadius={70} outerRadius={110}
                paddingAngle={3}
              >
                {data.distribution.map((e) => <Cell key={e.name} fill={e.color} stroke="#0F172A" strokeWidth={3} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#94A3B8", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
};

export default Analytics;
