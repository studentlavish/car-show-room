import React, { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usersApi } from "../lib/api";
import { format } from "date-fns";
import { UserPlus, ShieldCheck, User, Shield, Trash2 } from "lucide-react";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "../components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select";
import { toast } from "sonner";

const roleStyles = {
  Admin: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20", icon: ShieldCheck },
  Manager: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20", icon: Shield },
  "Security Guard": { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", icon: User },
};

const Users = () => {
  const qc = useQueryClient();
  const { data: users } = useQuery({ queryKey: ["users"], queryFn: usersApi.list });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", username: "", password: "", role: "Manager" });

  const create = async () => {
    try {
      await usersApi.create(form);
      toast.success("User created");
      setOpen(false);
      setForm({ name: "", username: "", password: "", role: "Manager" });
      qc.invalidateQueries({ queryKey: ["users"] });
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed to create");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await usersApi.remove(id);
      toast.success("User deleted");
      qc.invalidateQueries({ queryKey: ["users"] });
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed to delete");
    }
  };

  return (
    <div className="space-y-6" data-testid="users-page">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-blue-400 mb-1">Team Management</div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Users & Permissions</h2>
        </div>
        <Button onClick={() => setOpen(true)} data-testid="add-user-btn" className="bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/20">
          <UserPlus className="w-4 h-4 mr-1.5" /> Add User
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(users || []).map((u, i) => {
          const s = roleStyles[u.role] || roleStyles["Security Guard"];
          const Icon = s.icon;
          return (
            <motion.div
              key={u.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass card-hover rounded-2xl p-6"
              data-testid={`user-card-${u.username}`}
            >
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-600/30">
                  {u.name?.[0] || "U"}
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium border flex items-center gap-1.5 ${s.bg} ${s.text} ${s.border}`}>
                  <Icon className="w-3 h-3" /> {u.role}
                </span>
              </div>

              <div className="mt-4">
                <div className="text-white font-semibold text-lg tracking-tight">{u.name}</div>
                <div className="text-slate-500 text-sm font-mono">@{u.username}</div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Status</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    u.status === "Active" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-slate-500/10 text-slate-400 border-slate-500/20"
                  }`}>{u.status}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Last Login</span>
                  <span className="text-slate-300">{u.last_login ? format(new Date(u.last_login), "MMM d, HH:mm") : "Never"}</span>
                </div>
              </div>

              {u.role !== "Admin" && (
                <button
                  onClick={() => remove(u.id)}
                  data-testid={`delete-user-${u.username}`}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-red-500/5 hover:bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              )}
            </motion.div>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-[#0B1120] border-white/10 text-white max-w-lg" data-testid="user-form-modal">
          <DialogHeader>
            <DialogTitle>New User</DialogTitle>
            <DialogDescription className="text-slate-400">Create a new team member account.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1.5 block uppercase tracking-wider">Full Name</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-white/5 border-white/10 text-white" data-testid="user-form-name" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1.5 block uppercase tracking-wider">Username</label>
              <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="bg-white/5 border-white/10 text-white" data-testid="user-form-username" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1.5 block uppercase tracking-wider">Password</label>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="bg-white/5 border-white/10 text-white" data-testid="user-form-password" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 mb-1.5 block uppercase tracking-wider">Role</label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#0B1120] border-white/10 text-white">
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="Manager">Manager</SelectItem>
                  <SelectItem value="Security Guard">Security Guard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)} className="text-slate-300 hover:bg-white/5">Cancel</Button>
            <Button onClick={create} data-testid="user-form-save" className="bg-blue-600 hover:bg-blue-500">Create User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Users;
