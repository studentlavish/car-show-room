import React, { useState } from "react";
import { motion } from "framer-motion";
import { FileSpreadsheet, FileText, FileType, Download, Calendar, CalendarDays, CalendarRange, Loader2 } from "lucide-react";
import { reportsApi } from "../lib/api";
import { toast } from "sonner";

const periods = [
  { key: "daily", label: "Daily Report", desc: "Today's entries and exits", icon: Calendar },
  { key: "weekly", label: "Weekly Report", desc: "Current week (Mon – Sun)", icon: CalendarDays },
  { key: "monthly", label: "Monthly Report", desc: "Current calendar month", icon: CalendarRange },
];

const formats = [
  { key: "excel", label: "Excel", icon: FileSpreadsheet, color: "emerald" },
  { key: "pdf", label: "PDF", icon: FileText, color: "red" },
  { key: "csv", label: "CSV", icon: FileType, color: "blue" },
];

const Reports = () => {
  const [busy, setBusy] = useState(null);

  const handleExport = async (period, fmt) => {
    setBusy(`${period}-${fmt}`);
    try {
      await reportsApi.download(period, fmt);
      toast.success(`${fmt.toUpperCase()} report downloaded`);
    } catch {
      toast.error("Export failed");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6" data-testid="reports-page">
      <div className="glass rounded-2xl p-6 md:p-8 relative overflow-hidden">
        <div className="max-w-2xl relative z-10">
          <div className="text-[10px] uppercase tracking-[0.2em] text-blue-400 mb-2">Reporting Suite</div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Generate professional reports</h2>
          <p className="text-slate-400 mt-2 max-w-lg">
            Export vehicle activity in Excel, PDF, or CSV format for compliance, backups, and stakeholder review.
          </p>
        </div>
        <div className="orb w-[300px] h-[300px] bg-blue-600 -top-24 -right-24 opacity-40" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {periods.map((p, i) => (
          <motion.div
            key={p.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass card-hover rounded-2xl p-6 flex flex-col"
            data-testid={`report-card-${p.key}`}
          >
            <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4">
              <p.icon className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="text-lg font-semibold text-white tracking-tight">{p.label}</div>
            <div className="text-sm text-slate-500 mt-1">{p.desc}</div>

            <div className="mt-6 pt-6 border-t border-white/5 space-y-2">
              <div className="text-[10px] uppercase tracking-[0.15em] text-slate-500 mb-2">Export as</div>
              {formats.map((f) => (
                <button
                  key={f.key}
                  data-testid={`export-${p.key}-${f.key}`}
                  onClick={() => handleExport(p.key, f.key)}
                  disabled={busy === `${p.key}-${f.key}`}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-500/30 text-slate-300 hover:text-white transition-all group disabled:opacity-60"
                >
                  <f.icon className={`w-4 h-4 ${
                    f.color === "emerald" ? "text-emerald-400" : f.color === "red" ? "text-red-400" : "text-blue-400"
                  }`} />
                  <span className="text-sm font-medium">{f.label}</span>
                  <span className="ml-auto">
                    {busy === `${p.key}-${f.key}` ? (
                      <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                    ) : (
                      <Download className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-y-0.5 transition-all" />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <FileSpreadsheet className="w-4 h-4 text-blue-400" />
          </div>
          <h3 className="text-white font-semibold">Automated WhatsApp Reports</h3>
        </div>
        <p className="text-sm text-slate-400 max-w-2xl mt-2">
          Daily summary reports can be auto-dispatched via WhatsApp Business API to configured recipients at a scheduled
          time. Configure this from Settings → WhatsApp Report Time.
          <span className="ml-1 text-blue-400/80">(Placeholder for future integration)</span>
        </p>
      </div>
    </div>
  );
};

export default Reports;
