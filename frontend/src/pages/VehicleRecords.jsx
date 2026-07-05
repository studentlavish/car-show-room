import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Search, Filter, Eye, Pencil, Trash2, Plus, CarFront, Phone,
  Clock, LogOut as LogOutIcon, X, Calendar as CalendarIcon
} from "lucide-react";
import { vehiclesApi } from "../lib/api";
import { format, formatDistanceStrict } from "date-fns";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "../components/ui/dialog";
import { toast } from "sonner";

const StatusBadge = ({ status }) => {
  const map = {
    inside: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    exited: "bg-slate-500/10 text-slate-400 border-slate-500/20",
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  };
  const label = { inside: "Inside", exited: "Exited", pending: "Pending" }[status];
  return (
    <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium border inline-block ${map[status]}`}>
      {label}
    </span>
  );
};

const VehicleTable = ({ statusFilter: forceStatus, title = "Vehicle Records" }) => {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(forceStatus || "all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [detail, setDetail] = useState(null);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["vehicles", forceStatus || statusFilter, search, dateFrom, dateTo],
    queryFn: () =>
      vehiclesApi.list({
        search: search || undefined,
        status: forceStatus || (statusFilter !== "all" ? statusFilter : undefined),
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      }),
  });

  const rows = data || [];

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this vehicle record?")) return;
    try {
      await vehiclesApi.remove(id);
      toast.success("Vehicle deleted");
      qc.invalidateQueries({ queryKey: ["vehicles"] });
      qc.invalidateQueries({ queryKey: ["recent-vehicles"] });
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="space-y-6" data-testid="vehicle-records-page">
      {/* Filters */}
      <div className="glass rounded-2xl p-4 md:p-5">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              data-testid="vehicle-search-input"
              placeholder="Search by vehicle number, owner, contact…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-slate-500 h-11"
            />
          </div>

          {!forceStatus && (
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger
                data-testid="vehicle-status-filter"
                className="w-full lg:w-[160px] bg-white/5 border-white/10 text-white h-11"
              >
                <Filter className="w-4 h-4 mr-2 text-slate-500" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#0B1120] border-white/10 text-white">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="inside">Inside</SelectItem>
                <SelectItem value="exited">Exited</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          )}

          <div className="flex gap-2">
            <Input
              type="date"
              value={dateFrom.split("T")[0] || ""}
              onChange={(e) => setDateFrom(e.target.value ? new Date(e.target.value).toISOString() : "")}
              className="bg-white/5 border-white/10 text-white h-11"
              data-testid="date-from-input"
            />
            <Input
              type="date"
              value={dateTo.split("T")[0] || ""}
              onChange={(e) => setDateTo(e.target.value ? new Date(e.target.value + "T23:59:59").toISOString() : "")}
              className="bg-white/5 border-white/10 text-white h-11"
              data-testid="date-to-input"
            />
          </div>

          <Button
            onClick={() => setCreating(true)}
            data-testid="add-vehicle-btn"
            className="bg-blue-600 hover:bg-blue-500 h-11 shadow-lg shadow-blue-600/20"
          >
            <Plus className="w-4 h-4 mr-1" /> Add Vehicle
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden" data-testid="vehicles-table">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-[0.15em] text-slate-500 border-b border-white/5">
                <th className="p-4 font-semibold">Vehicle No.</th>
                <th className="p-4 font-semibold">Owner Name</th>
                <th className="p-4 font-semibold">Contact</th>
                <th className="p-4 font-semibold">Entry Time</th>
                <th className="p-4 font-semibold">Exit Time</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={7} className="p-8 text-center text-slate-500">Loading…</td></tr>
              )}
              {!isLoading && rows.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-slate-500">No vehicles found</td></tr>
              )}
              {rows.map((v) => (
                <tr key={v.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors text-slate-300">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                        <CarFront className="w-4 h-4 text-blue-400" />
                      </div>
                      <div>
                        <div className="text-white font-mono text-sm font-medium">{v.vehicle_number}</div>
                        <div className="text-[11px] text-slate-500">{v.vehicle_model || "—"}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-white">{v.owner_name}</td>
                  <td className="p-4 text-sm text-slate-400 font-mono">{v.contact_number}</td>
                  <td className="p-4 text-sm">{format(new Date(v.entry_time), "MMM d, HH:mm")}</td>
                  <td className="p-4 text-sm">{v.exit_time ? format(new Date(v.exit_time), "MMM d, HH:mm") : "—"}</td>
                  <td className="p-4"><StatusBadge status={v.status} /></td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        data-testid={`view-vehicle-${v.id}`}
                        onClick={() => setDetail(v)}
                        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-blue-500/20 hover:text-blue-400 border border-white/10 flex items-center justify-center transition-colors text-slate-400"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        data-testid={`edit-vehicle-${v.id}`}
                        onClick={() => setEditing(v)}
                        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 border border-white/10 flex items-center justify-center transition-colors text-slate-400"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        data-testid={`delete-vehicle-${v.id}`}
                        onClick={() => handleDelete(v.id)}
                        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-red-500/20 hover:text-red-400 border border-white/10 flex items-center justify-center transition-colors text-slate-400"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <VehicleDetailModal vehicle={detail} onClose={() => setDetail(null)} />
      <VehicleFormModal
        open={!!editing || creating}
        vehicle={editing}
        onClose={() => { setEditing(null); setCreating(false); }}
        onSaved={() => {
          qc.invalidateQueries({ queryKey: ["vehicles"] });
          qc.invalidateQueries({ queryKey: ["recent-vehicles"] });
          qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
        }}
      />
    </div>
  );
};

const VehicleDetailModal = ({ vehicle, onClose }) => {
  if (!vehicle) return null;
  const total = vehicle.exit_time
    ? formatDistanceStrict(new Date(vehicle.exit_time), new Date(vehicle.entry_time))
    : formatDistanceStrict(new Date(), new Date(vehicle.entry_time)) + " (ongoing)";

  return (
    <Dialog open={!!vehicle} onOpenChange={onClose}>
      <DialogContent className="bg-[#0B1120] border-white/10 text-white max-w-2xl p-0 overflow-hidden" data-testid="vehicle-details-modal">
        <div className="relative h-48 bg-black">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: "url(https://images.unsplash.com/photo-1560009306-b0f461259d53?auto=format&fit=crop&w=1200&q=80)" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/50 to-transparent" />
          <div className="absolute bottom-4 left-6 right-6">
            <div className="text-[10px] uppercase tracking-[0.2em] text-blue-400 mb-1">Vehicle Details</div>
            <div className="text-2xl font-bold text-white tracking-tight">{vehicle.vehicle_number}</div>
            <div className="text-sm text-slate-300">{vehicle.vehicle_model || "Vehicle"}</div>
          </div>
          <StatusBadge status={vehicle.status} />
        </div>

        <div className="p-6 grid grid-cols-2 gap-4">
          <DetailItem label="Owner Name" value={vehicle.owner_name} />
          <DetailItem label="Contact" value={vehicle.contact_number} icon={Phone} />
          <DetailItem label="Entry Time" value={format(new Date(vehicle.entry_time), "PPp")} icon={Clock} />
          <DetailItem label="Exit Time" value={vehicle.exit_time ? format(new Date(vehicle.exit_time), "PPp") : "—"} icon={LogOutIcon} />
          <div className="col-span-2 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <div className="text-[10px] uppercase tracking-[0.15em] text-blue-400 mb-1">Total Parking Time</div>
            <div className="text-xl font-semibold text-white">{total}</div>
          </div>
          {vehicle.notes && (
            <div className="col-span-2 text-sm text-slate-400">
              <div className="text-[10px] uppercase tracking-[0.15em] text-slate-500 mb-1">Notes</div>
              {vehicle.notes}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const DetailItem = ({ label, value, icon: Icon }) => (
  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
    <div className="text-[10px] uppercase tracking-[0.15em] text-slate-500 mb-1 flex items-center gap-1.5">
      {Icon && <Icon className="w-3 h-3" />} {label}
    </div>
    <div className="text-sm text-white font-medium">{value}</div>
  </div>
);

const VehicleFormModal = ({ open, vehicle, onClose, onSaved }) => {
  const [form, setForm] = useState({
    owner_name: "", vehicle_number: "", contact_number: "", vehicle_model: "", status: "inside",
  });
  React.useEffect(() => {
    if (vehicle) setForm({
      owner_name: vehicle.owner_name || "",
      vehicle_number: vehicle.vehicle_number || "",
      contact_number: vehicle.contact_number || "",
      vehicle_model: vehicle.vehicle_model || "",
      status: vehicle.status || "inside",
    });
    else setForm({ owner_name: "", vehicle_number: "", contact_number: "", vehicle_model: "", status: "inside" });
  }, [vehicle, open]);

  const save = async () => {
    try {
      if (vehicle) await vehiclesApi.update(vehicle.id, form);
      else await vehiclesApi.create(form);
      toast.success(vehicle ? "Vehicle updated" : "Vehicle added");
      onSaved?.();
      onClose();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed to save");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-[#0B1120] border-white/10 text-white max-w-lg" data-testid="vehicle-form-modal">
        <DialogHeader>
          <DialogTitle>{vehicle ? "Edit Vehicle" : "Add Vehicle"}</DialogTitle>
          <DialogDescription className="text-slate-400">
            {vehicle ? "Update the vehicle record details." : "Record a new vehicle entry."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Field label="Owner Name" value={form.owner_name} onChange={(v) => setForm({ ...form, owner_name: v })} testid="form-owner-name" />
          <Field label="Vehicle Number" value={form.vehicle_number} onChange={(v) => setForm({ ...form, vehicle_number: v })} testid="form-vehicle-number" />
          <Field label="Contact" value={form.contact_number} onChange={(v) => setForm({ ...form, contact_number: v })} testid="form-contact" />
          <Field label="Vehicle Model" value={form.vehicle_model} onChange={(v) => setForm({ ...form, vehicle_model: v })} testid="form-model" />
          <div className="col-span-2">
            <label className="text-xs font-medium text-slate-400 mb-1.5 block uppercase tracking-wider">Status</label>
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
              <SelectTrigger className="bg-white/5 border-white/10 text-white"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-[#0B1120] border-white/10 text-white">
                <SelectItem value="inside">Inside</SelectItem>
                <SelectItem value="exited">Exited</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="text-slate-300 hover:bg-white/5">Cancel</Button>
          <Button onClick={save} data-testid="vehicle-form-save" className="bg-blue-600 hover:bg-blue-500">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const Field = ({ label, value, onChange, testid }) => (
  <div>
    <label className="text-xs font-medium text-slate-400 mb-1.5 block uppercase tracking-wider">{label}</label>
    <Input value={value} onChange={(e) => onChange(e.target.value)} data-testid={testid} className="bg-white/5 border-white/10 text-white" />
  </div>
);

export default VehicleTable;
