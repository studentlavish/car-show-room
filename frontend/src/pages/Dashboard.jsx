import React from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  LogIn, LogOut, CarFront, Package, Users, Calendar,
  TrendingUp, TrendingDown, Video, Wifi, Clock, Activity
} from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";
import { dashboardApi, vehiclesApi, settingsApi } from "../lib/api";
import { format } from "date-fns";
import { Skeleton } from "../components/ui/skeleton";

const iconMap = {
  today_entry: LogIn,
  today_exit: LogOut,
  cars_inside: CarFront,
  total_vehicles: Package,
  visitors_today: Users,
  monthly_visitors: Calendar,
};
const labelMap = {
  today_entry: "Today's Entry",
  today_exit: "Today's Exit",
  cars_inside: "Cars Inside",
  total_vehicles: "Total Vehicles",
  visitors_today: "Visitors Today",
  monthly_visitors: "Monthly Visitors",
};

const StatCard = ({ statKey, data, index }) => {
  const Icon = iconMap[statKey];
  const positive = (data?.change ?? 0) >= 0;
  const chartData = (data?.trend || []).map((v, i) => ({ x: i, v }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      whileHover={{ y: -3 }}
      data-testid={`stat-card-${statKey}`}
      className="glass card-hover rounded-2xl p-6 relative overflow-hidden group"
    >
      <div className="flex items-start justify-between mb-6">
        <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/20 flex items-center justify-center text-blue-400">
          <Icon className="w-5 h-5" strokeWidth={1.75} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-semibold ${positive ? "text-emerald-400" : "text-red-400"}`}>
          {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {Math.abs(data?.change ?? 0)}%
        </div>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">{labelMap[statKey]}</div>
          <div className="text-3xl font-bold text-white tracking-tight">{data?.value ?? 0}</div>
        </div>
        <div className="w-24 h-12">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id={`grad-${statKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip contentStyle={{ background: "#0B1120", border: "1px solid rgba(255,255,255,0.1)", fontSize: 11 }} />
              <Area type="monotone" dataKey="v" stroke="#2563EB" strokeWidth={2} fill={`url(#grad-${statKey})`} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
};

const StatusBadge = ({ status }) => {
  const map = {
    inside: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    exited: "bg-slate-500/10 text-slate-400 border-slate-500/20",
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  };
  const label = { inside: "Inside", exited: "Exited", pending: "Pending" }[status];
  return (
    <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${map[status]}`}>
      {label}
    </span>
  );
};

const LiveCameraCard = ({ settings }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: 0.3 }}
    className="glass rounded-2xl overflow-hidden lg:col-span-2 lg:row-span-2"
    data-testid="live-camera-card"
  >
    <div className="relative aspect-video lg:aspect-auto lg:h-full min-h-[320px] bg-black">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-70"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1560009306-b0f461259d53?auto=format&fit=crop&w=1600&q=80)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/40 to-transparent" />

      {/* Scan line overlay */}
      <div className="absolute inset-x-0 top-0 h-full pointer-events-none">
        <motion.div
          initial={{ y: 0 }}
          animate={{ y: "100%" }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent"
        />
      </div>

      {/* HUD */}
      <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        <span className="text-xs font-semibold text-white tracking-wider">LIVE</span>
      </div>

      <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-xs text-slate-300">
        <Video className="w-3.5 h-3.5" /> Cam-01 · Main Entrance
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="glass rounded-xl p-3">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <Wifi className="w-3.5 h-3.5" /> ONLINE
            </div>
            <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Camera Status</div>
          </div>
          <div className="glass rounded-xl p-3">
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold">
              <Clock className="w-3.5 h-3.5" /> {format(new Date(), "HH:mm:ss")}
            </div>
            <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">Last Scan</div>
          </div>
          <div className="glass rounded-xl p-3">
            <div className="flex items-center gap-2 text-slate-200 text-xs font-semibold">
              <Activity className="w-3.5 h-3.5" /> ANPR READY
            </div>
            <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">AI Engine</div>
          </div>
        </div>
        <div className="text-[10px] text-slate-500 uppercase tracking-wider">
          Camera IP: {settings?.camera_ip || "—"}:{settings?.camera_port || "—"} · Placeholder for future ANPR/CCTV integration
        </div>
      </div>
    </div>
  </motion.div>
);

const RecentVehiclesCard = ({ vehicles }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: 0.4 }}
    className="glass rounded-2xl overflow-hidden"
    data-testid="recent-vehicles-card"
  >
    <div className="flex items-center justify-between p-6 border-b border-white/5">
      <div>
        <h3 className="text-white font-semibold tracking-tight">Recent Vehicles</h3>
        <p className="text-xs text-slate-500 mt-0.5">Latest 6 entries at the gate</p>
      </div>
      <div className="text-[11px] px-2 py-1 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20">
        Live
      </div>
    </div>
    <div className="divide-y divide-white/5">
      {(vehicles || []).slice(0, 6).map((v) => (
        <div key={v.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-white/5 transition-colors">
          <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
            <CarFront className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm text-white font-medium truncate">{v.owner_name}</div>
            <div className="text-xs text-slate-500 font-mono">{v.vehicle_number}</div>
          </div>
          <div className="hidden sm:block text-xs text-slate-400">
            {format(new Date(v.entry_time), "MMM d, HH:mm")}
          </div>
          <StatusBadge status={v.status} />
        </div>
      ))}
      {(!vehicles || vehicles.length === 0) && (
        <div className="p-8 text-center text-sm text-slate-500">No vehicles yet</div>
      )}
    </div>
  </motion.div>
);

const Dashboard = () => {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats"], queryFn: dashboardApi.stats, refetchInterval: 30000,
  });
  const { data: vehicles } = useQuery({
    queryKey: ["recent-vehicles"], queryFn: () => vehiclesApi.list({ limit: 10 }),
  });
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });

  const keys = ["today_entry", "today_exit", "cars_inside", "total_vehicles", "visitors_today", "monthly_visitors"];

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {keys.map((k, i) =>
          statsLoading ? (
            <Skeleton key={k} className="h-[140px] rounded-2xl bg-white/5" />
          ) : (
            <StatCard key={k} statKey={k} data={stats?.[k]} index={i} />
          )
        )}
      </div>

      {/* Live Camera + Recent Vehicles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <LiveCameraCard settings={settings} />
        <RecentVehiclesCard vehicles={vehicles} />
      </div>
    </div>
  );
};

export default Dashboard;
