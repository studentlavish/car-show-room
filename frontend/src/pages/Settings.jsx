import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { settingsApi } from "../lib/api";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Switch } from "../components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select";
import {
  Building2, Camera, Database, MessageCircle, ShieldCheck, HardDriveDownload, Save
} from "lucide-react";
import { toast } from "sonner";

const Section = ({ icon: Icon, title, desc, children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass rounded-2xl p-6"
  >
    <div className="flex items-center gap-3 mb-5">
      <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
        <Icon className="w-4 h-4 text-blue-400" />
      </div>
      <div>
        <h3 className="text-white font-semibold tracking-tight">{title}</h3>
        <p className="text-xs text-slate-500">{desc}</p>
      </div>
    </div>
    <div className="space-y-4">{children}</div>
  </motion.div>
);

const F = ({ label, children }) => (
  <div>
    <label className="text-[11px] font-medium text-slate-400 mb-1.5 block uppercase tracking-wider">{label}</label>
    {children}
  </div>
);

const Settings = () => {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (data) setForm(data); }, [data]);

  const upd = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      await settingsApi.update(form);
      toast.success("Settings saved");
      qc.invalidateQueries({ queryKey: ["settings"] });
    } catch {
      toast.error("Failed to save");
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6" data-testid="settings-page">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-blue-400 mb-1">Configuration</div>
          <h2 className="text-2xl font-bold text-white tracking-tight">System Settings</h2>
        </div>
        <Button onClick={save} disabled={saving} data-testid="settings-save-btn" className="bg-blue-600 hover:bg-blue-500">
          <Save className="w-4 h-4 mr-1.5" /> {saving ? "Saving…" : "Save Changes"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section icon={Building2} title="Company Details" desc="Business identity used in reports" delay={0}>
          <F label="Company Name">
            <Input value={form.company_name || ""} onChange={(e) => upd("company_name", e.target.value)} className="bg-white/5 border-white/10 text-white" data-testid="settings-company-name" />
          </F>
          <F label="Address">
            <Input value={form.company_address || ""} onChange={(e) => upd("company_address", e.target.value)} className="bg-white/5 border-white/10 text-white" />
          </F>
          <div className="grid grid-cols-2 gap-3">
            <F label="Phone">
              <Input value={form.company_phone || ""} onChange={(e) => upd("company_phone", e.target.value)} className="bg-white/5 border-white/10 text-white" />
            </F>
            <F label="Email">
              <Input value={form.company_email || ""} onChange={(e) => upd("company_email", e.target.value)} className="bg-white/5 border-white/10 text-white" />
            </F>
          </div>
        </Section>

        <Section icon={Camera} title="Camera Settings" desc="CCTV / IP camera endpoint" delay={0.05}>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <F label="Camera IP">
                <Input value={form.camera_ip || ""} onChange={(e) => upd("camera_ip", e.target.value)} className="bg-white/5 border-white/10 text-white font-mono" />
              </F>
            </div>
            <F label="Port">
              <Input value={form.camera_port || ""} onChange={(e) => upd("camera_port", e.target.value)} className="bg-white/5 border-white/10 text-white font-mono" />
            </F>
          </div>
          <F label="Status">
            <Select value={form.camera_status || "online"} onValueChange={(v) => upd("camera_status", v)}>
              <SelectTrigger className="bg-white/5 border-white/10 text-white"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-[#0B1120] border-white/10 text-white">
                <SelectItem value="online">Online</SelectItem>
                <SelectItem value="offline">Offline</SelectItem>
              </SelectContent>
            </Select>
          </F>
        </Section>

        <Section icon={Database} title="Database & Retention" desc="Automatic cleanup policy" delay={0.1}>
          <F label="Auto Delete After (days)">
            <Input type="number" value={form.auto_delete_days ?? 180} onChange={(e) => upd("auto_delete_days", parseInt(e.target.value || "0", 10))} className="bg-white/5 border-white/10 text-white" />
          </F>
          <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 text-xs text-amber-300/90">
            Records older than <b>{form.auto_delete_days || 180} days</b> are automatically purged from the database.
          </div>
        </Section>

        <Section icon={MessageCircle} title="WhatsApp Reports" desc="Auto-send scheduled summary" delay={0.15}>
          <F label="Daily Report Time">
            <Input type="time" value={form.whatsapp_report_time || "18:00"} onChange={(e) => upd("whatsapp_report_time", e.target.value)} className="bg-white/5 border-white/10 text-white" />
          </F>
          <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20 text-xs text-blue-300/80">
            Placeholder for future WhatsApp Business API integration.
          </div>
        </Section>

        <Section icon={HardDriveDownload} title="Backup" desc="Automated data backup" delay={0.2}>
          <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
            <div>
              <div className="text-sm text-white font-medium">Enable automated backups</div>
              <div className="text-xs text-slate-500 mt-0.5">Save encrypted database snapshots</div>
            </div>
            <Switch checked={!!form.backup_enabled} onCheckedChange={(v) => upd("backup_enabled", v)} />
          </div>
          <F label="Backup Frequency">
            <Select value={form.backup_frequency || "daily"} onValueChange={(v) => upd("backup_frequency", v)}>
              <SelectTrigger className="bg-white/5 border-white/10 text-white"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-[#0B1120] border-white/10 text-white">
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </F>
        </Section>

        <Section icon={ShieldCheck} title="Security" desc="System security overview" delay={0.25}>
          <div className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
            <div className="text-sm font-semibold text-emerald-400">All systems secure</div>
            <div className="text-xs text-slate-400 mt-1">JWT authentication · bcrypt password hashing · role-based access</div>
          </div>
          <div className="text-xs text-slate-500">Last updated: {form.updated_at ? new Date(form.updated_at).toLocaleString() : "—"}</div>
        </Section>
      </div>
    </div>
  );
};

export default Settings;
