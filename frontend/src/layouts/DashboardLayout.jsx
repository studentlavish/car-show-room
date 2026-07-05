import React from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Radio, Car, LogIn as LogInIcon, LogOut as LogOutIcon,
  FileBarChart2, PieChart, Settings as Cog, Users as UsersIcon, Search,
  Bell, LogOut, ChevronRight
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator,
} from "../components/ui/dropdown-menu";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true, id: "dashboard" },
  { to: "/live", label: "Live Monitoring", icon: Radio, id: "live" },
  { to: "/vehicles", label: "Vehicle Records", icon: Car, id: "vehicles" },
  { to: "/entry", label: "Entry History", icon: LogInIcon, id: "entry" },
  { to: "/exit", label: "Exit History", icon: LogOutIcon, id: "exit" },
  { to: "/reports", label: "Reports", icon: FileBarChart2, id: "reports" },
  { to: "/analytics", label: "Analytics", icon: PieChart, id: "analytics" },
  { to: "/settings", label: "Settings", icon: Cog, id: "settings" },
  { to: "/users", label: "Users", icon: UsersIcon, id: "users" },
];

const pageTitles = {
  "/": "Dashboard",
  "/live": "Live Monitoring",
  "/vehicles": "Vehicle Records",
  "/entry": "Entry History",
  "/exit": "Exit History",
  "/reports": "Reports",
  "/analytics": "Analytics",
  "/settings": "Settings",
  "/users": "Users",
};

const Sidebar = () => (
  <aside
    data-testid="sidebar"
    className="fixed left-0 top-0 h-screen w-64 bg-[#0B1120]/90 backdrop-blur-2xl border-r border-white/10 z-40 flex flex-col"
  >
    <div className="h-16 flex items-center gap-3 px-6 border-b border-white/10">
      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-600/30">
        <Car className="w-5 h-5 text-white" strokeWidth={2} />
      </div>
      <div className="leading-tight">
        <div className="text-white font-bold text-lg tracking-tight">RDX</div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Showroom OS</div>
      </div>
    </div>

    <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          data-testid={`sidebar-nav-${item.id}`}
          className={({ isActive }) =>
            [
              "group flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all",
              isActive
                ? "text-white bg-blue-600/15 border border-blue-500/30 shadow-[inset_0_0_20px_rgba(37,99,235,0.15)]"
                : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent",
            ].join(" ")
          }
        >
          {({ isActive }) => (
            <>
              <item.icon className="w-4 h-4" strokeWidth={1.75} />
              <span>{item.label}</span>
              {isActive && <ChevronRight className="w-4 h-4 ml-auto text-blue-400" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>

    <div className="p-4 border-t border-white/10">
      <div className="glass rounded-xl p-3 text-xs text-slate-400">
        <div className="text-blue-400 font-semibold mb-1">RDX Enterprise</div>
        <div>v1.0.0 · Premium</div>
      </div>
    </div>
  </aside>
);

const TopNav = ({ title }) => {
  const { user, logout } = useAuth();
  return (
    <header
      data-testid="top-navbar"
      className="sticky top-0 z-30 h-16 flex items-center justify-between px-8 bg-[#0F172A]/70 backdrop-blur-xl border-b border-white/10"
    >
      <div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">RDX Showroom</div>
        <h1 className="text-lg font-semibold text-white tracking-tight">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" strokeWidth={1.75} />
          <Input
            data-testid="topnav-search"
            placeholder="Search vehicles, owners…"
            className="pl-9 w-72 bg-white/5 border-white/10 text-slate-200 placeholder:text-slate-500 focus-visible:ring-blue-500/50"
          />
        </div>

        <button
          data-testid="notifications-btn"
          className="relative w-10 h-10 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 flex items-center justify-center transition-colors"
        >
          <Bell className="w-4 h-4 text-slate-300" strokeWidth={1.75} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full ring-2 ring-[#0F172A]" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              data-testid="user-profile-btn"
              className="flex items-center gap-3 pl-1 pr-3 py-1 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold">
                {user?.name?.[0] || "A"}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-medium text-white leading-none">{user?.name}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{user?.role}</div>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 bg-[#0B1120] border-white/10 text-slate-200">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem className="focus:bg-white/10 focus:text-white">
              Profile Settings
            </DropdownMenuItem>
            <DropdownMenuItem className="focus:bg-white/10 focus:text-white">
              Preferences
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem
              data-testid="logout-btn"
              className="text-red-400 focus:bg-red-500/10 focus:text-red-300"
              onClick={logout}
            >
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

const DashboardLayout = () => {
  const location = useLocation();
  const title = pageTitles[location.pathname] || "Dashboard";
  return (
    <div className="min-h-screen bg-[#0F172A] relative overflow-hidden">
      {/* decorative background */}
      <div className="grid-bg absolute inset-0 opacity-40 pointer-events-none" />
      <div className="orb w-[400px] h-[400px] bg-blue-600 top-[-100px] right-[-100px]" />
      <div className="orb w-[500px] h-[500px] bg-blue-800 bottom-[-200px] left-[100px]" />

      <Sidebar />
      <div className="pl-64 relative z-10">
        <TopNav title={title} />
        <main className="p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>

          <footer className="mt-16 pt-6 border-t border-white/5 text-center text-xs text-slate-500">
            © 2026 RDX Car Showroom Management System · All rights reserved
          </footer>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
