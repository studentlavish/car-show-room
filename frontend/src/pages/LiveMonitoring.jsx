import React from "react";
import { motion } from "framer-motion";
import { Video, Wifi, WifiOff, Radio, Signal, Cpu, ShieldAlert } from "lucide-react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { settingsApi } from "../lib/api";

const CameraTile = ({ id, name, online = true, index }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.98 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay: index * 0.07 }}
    className="glass rounded-2xl overflow-hidden group"
    data-testid={`camera-tile-${id}`}
  >
    <div className="relative aspect-video bg-black overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-70 group-hover:scale-105 transition-transform duration-500"
        style={{ backgroundImage: online
          ? "url(https://images.unsplash.com/photo-1560009306-b0f461259d53?auto=format&fit=crop&w=1200&q=80)"
          : "linear-gradient(#0F172A,#0F172A)" }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />

      {online && (
        <motion.div
          initial={{ y: 0 }} animate={{ y: "100%" }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear", delay: index * 0.4 }}
          className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent"
        />
      )}

      <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px]">
        {online ? (
          <><span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" /><span className="text-white font-semibold">LIVE</span></>
        ) : (
          <><span className="w-1.5 h-1.5 rounded-full bg-slate-500" /><span className="text-slate-400 font-semibold">OFFLINE</span></>
        )}
      </div>

      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] text-slate-300">
        {id}
      </div>

      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
        <div className="text-sm text-white font-medium">{name}</div>
        <div className="text-[10px] text-slate-400 font-mono">{format(new Date(), "HH:mm:ss")}</div>
      </div>
    </div>
  </motion.div>
);

const LiveMonitoring = () => {
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });
  const cameras = [
    { id: "CAM-01", name: "Main Entrance", online: true },
    { id: "CAM-02", name: "Exit Gate", online: true },
    { id: "CAM-03", name: "VIP Parking", online: true },
    { id: "CAM-04", name: "Service Bay", online: false },
    { id: "CAM-05", name: "Showroom Floor A", online: true },
    { id: "CAM-06", name: "Rooftop Lot", online: true },
  ];

  return (
    <div className="space-y-6" data-testid="live-monitoring-page">
      {/* Status bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatusStat icon={Wifi} label="Cameras Online" value="5 / 6" color="emerald" />
        <StatusStat icon={Cpu} label="ANPR Engine" value="Ready" color="blue" hint="Placeholder"/>
        <StatusStat icon={Signal} label="Bandwidth" value="24 Mbps" color="blue" />
        <StatusStat icon={ShieldAlert} label="Alerts (24h)" value="0" color="emerald" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cameras.map((c, i) => <CameraTile key={c.id} {...c} index={i} />)}
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <Radio className="w-4 h-4 text-blue-400" />
          </div>
          <h3 className="text-white font-semibold">AI Number Plate Recognition (ANPR)</h3>
        </div>
        <p className="text-sm text-slate-400 mt-2 max-w-2xl">
          Reserved for future integration with computer-vision powered plate detection. When enabled, detected plates will
          auto-populate the vehicle records in real-time and match them against known owners.
        </p>
        <div className="mt-4 text-xs text-slate-500">
          Camera endpoint: <span className="font-mono text-slate-300">{settings?.camera_ip}:{settings?.camera_port}</span>
        </div>
      </div>
    </div>
  );
};

const StatusStat = ({ icon: Icon, label, value, color, hint }) => (
  <div className="glass rounded-2xl p-5 flex items-center gap-4">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
      color === "emerald" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
      "bg-blue-500/10 text-blue-400 border border-blue-500/20"
    }`}>
      <Icon className="w-4 h-4" />
    </div>
    <div>
      <div className="text-[10px] uppercase tracking-[0.15em] text-slate-500">{label}</div>
      <div className="text-white font-semibold text-lg">{value}</div>
      {hint && <div className="text-[10px] text-blue-400/70">{hint}</div>}
    </div>
  </div>
);

export default LiveMonitoring;
