import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Car, Lock, User, Eye, EyeOff, ShieldCheck, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Input } from "../components/ui/input";
import { Checkbox } from "../components/ui/checkbox";
import { Button } from "../components/ui/button";
import { toast } from "sonner";

const Login = () => {
  const { login } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [remember, setRemember] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(username, password, remember);
      toast.success("Welcome to RDX Showroom");
      nav("/");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center bg-[#0F172A]">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url(https://images.pexels.com/photos/35879373/pexels-photo-35879373.jpeg)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A]/95 via-[#0F172A]/80 to-[#0F172A]/95" />
      <div className="grid-bg absolute inset-0 opacity-30" />
      <div className="orb w-[400px] h-[400px] bg-blue-600 top-20 right-20 animate-float" />
      <div className="orb w-[500px] h-[500px] bg-blue-900 bottom-10 left-20 animate-float" style={{ animationDelay: "3s" }} />

      <div className="relative z-10 grid lg:grid-cols-2 max-w-6xl w-full gap-12 px-6">
        {/* Left brand panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden lg:flex flex-col justify-between py-8"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-2xl shadow-blue-600/40">
              <Car className="w-6 h-6 text-white" strokeWidth={2} />
            </div>
            <div>
              <div className="text-white font-bold text-2xl tracking-tight">RDX</div>
              <div className="text-[11px] uppercase tracking-[0.25em] text-blue-400/80">Car Showroom OS</div>
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-[0.3em] text-blue-400/70 mb-4">Enterprise Edition</div>
            <h1 className="text-5xl xl:text-6xl font-bold text-white leading-[1.05] tracking-tight">
              Command your
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-200">showroom floor.</span>
            </h1>
            <p className="mt-6 text-slate-400 text-base max-w-md leading-relaxed">
              Real-time vehicle monitoring, deep analytics, and AI-ready number plate
              recognition — engineered for luxury automotive dealerships.
            </p>
            <div className="mt-8 flex items-center gap-6 text-slate-400 text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                Bank-grade security
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                Live systems online
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-600">© 2026 RDX Car Showroom Management System</div>
        </motion.div>

        {/* Right form panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex items-center"
        >
          <div className="w-full glass-strong rounded-2xl p-8 md:p-10 shadow-2xl shadow-blue-900/30">
            <div className="lg:hidden mb-6 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <Car className="w-5 h-5 text-white" />
              </div>
              <div className="text-white font-bold text-xl">RDX</div>
            </div>

            <div className="mb-8">
              <div className="text-[10px] uppercase tracking-[0.25em] text-blue-400 mb-2">Admin Portal</div>
              <h2 className="text-3xl font-bold text-white tracking-tight">Welcome Back</h2>
              <p className="text-slate-400 text-sm mt-1">Sign in to access your control center.</p>
            </div>

            <form onSubmit={submit} className="space-y-5" data-testid="login-form">
              <div>
                <label className="text-xs font-medium text-slate-400 mb-2 block uppercase tracking-wider">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" strokeWidth={1.75} />
                  <Input
                    data-testid="login-username-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="pl-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-600"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 mb-2 block uppercase tracking-wider">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" strokeWidth={1.75} />
                  <Input
                    data-testid="login-password-input"
                    type={showPwd ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 pr-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-600"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    data-testid="login-toggle-password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-slate-400 cursor-pointer">
                  <Checkbox
                    checked={remember}
                    onCheckedChange={(v) => setRemember(!!v)}
                    data-testid="login-remember-checkbox"
                    className="border-white/20 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  data-testid="login-forgot-password-link"
                  onClick={() => toast.info("Password reset link sent to admin email")}
                  className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                disabled={loading}
                data-testid="login-submit-button"
                className="w-full h-12 bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/30 group"
              >
                {loading ? "Authenticating…" : (
                  <span className="flex items-center gap-2">
                    Secure Login
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                )}
              </Button>

              <div className="pt-4 border-t border-white/10">
                <div className="text-[11px] text-slate-500 text-center">
                  Default: <span className="text-slate-300 font-mono">admin</span> /{" "}
                  <span className="text-slate-300 font-mono">admin123</span>
                </div>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
