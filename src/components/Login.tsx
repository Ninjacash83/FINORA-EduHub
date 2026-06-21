import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, User, Key, Info, Sparkles, Copy, Check } from "lucide-react";
import { UserRole } from "../types";
import { loginWithGoogle } from "../firebase";

interface LoginProps {
  onLoginSuccess: (role: UserRole, username: string) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [role, setRole] = useState<UserRole>("User");
  const [passkey, setPasskey] = useState("");
  const [errorOnSubmit, setErrorOnSubmit] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setErrorOnSubmit("");
    try {
      const user = await loginWithGoogle();
      if (user) {
        // If email is jurusninjacash@gmail.com, grant Admin, else default User
        const isAdmin = user.email === "jurusninjacash@gmail.com";
        onLoginSuccess(isAdmin ? "Admin" : "User", user.displayName || user.email || "Sobat FINORA");
      }
    } catch (err: any) {
      console.error(err);
      setErrorOnSubmit(err?.message || "Masuk dengan Google dibatalkan atau gagal.");
    } finally {
      setGoogleLoading(false);
    }
  };

  // Hardpass configs
  const USER_PASS_KEY = "AKU HEBAT SOBAT FINORA";
  const ADMIN_PASS_KEY = "KANGALI83";

  const handleCopyHint = () => {
    if (role !== "User") return;
    navigator.clipboard.writeText(USER_PASS_KEY);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleAutoFill = () => {
    if (role !== "User") return;
    setPasskey(USER_PASS_KEY);
    setErrorOnSubmit("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = passkey.trim();

    if (role === "User") {
      if (cleanInput === USER_PASS_KEY) {
        onLoginSuccess("User", "Sobat FINORA Hebat");
      } else {
        setErrorOnSubmit("Kata kunci salah! Gunakan: 'AKU HEBAT SOBAT FINORA'");
      }
    } else if (role === "Admin") {
      if (cleanInput === ADMIN_PASS_KEY) {
        onLoginSuccess("Admin", "KANGALI83");
      } else {
        setErrorOnSubmit("Sandi admin salah!");
      }
    }
  };

  return (
    <div id="login-screen" className="min-h-[85vh] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 overflow-hidden"
      >
        {/* Banner with Brand - Elegant Amber-Orange Rich Gradient */}
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-slate-950 p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-8 -mt-8" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full blur-xl -ml-8 -mb-8" />

          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            className="inline-flex items-center justify-center p-3.5 bg-black/20 rounded-2xl mb-3 border border-white/20 backdrop-blur-md"
          >
            <Sparkles className="h-8 w-8 text-slate-950" />
          </motion.div>

          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
            FINORA <span className="font-light">EduHub</span>
          </h1>
          <p className="text-slate-900/90 text-[10px] font-bold tracking-widest uppercase mt-1 font-mono">
            Knowledge & Innovation Center
          </p>
        </div>

        {/* Form area */}
        <div className="p-8 space-y-6">
          {role === "User" && (
            <div className="bg-slate-950/80 border border-slate-850 rounded-2xl p-4 text-xs text-slate-400 flex items-start gap-3">
              <Info className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-200">Petunjuk Autentikasi Pengujian:</p>
                <p className="mt-1 leading-relaxed text-[11px]">
                  Silakan pilih peran lalu gunakan tombol <span className="font-semibold text-amber-500 underline cursor-pointer hover:text-amber-400" onClick={handleAutoFill}>Isi Otomatis</span> untuk pengujian cepat tanpa manual typing.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role Filter */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">
                Pilih Peran Anggota
              </label>
              <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-950 rounded-2xl border border-slate-800">
                <button
                  type="button"
                  id="role-btn-user"
                  onClick={() => {
                    setRole("User");
                    setPasskey("");
                    setErrorOnSubmit("");
                  }}
                  className={`flex items-center justify-center gap-2 h-12 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer active:scale-95 ${
                    role === "User"
                      ? "bg-amber-500 text-slate-950 shadow-md font-black"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                  }`}
                >
                  <User className="h-4 w-4" />
                  Sobat FINORA
                </button>
                <button
                  type="button"
                  id="role-btn-admin"
                  onClick={() => {
                    setRole("Admin");
                    setPasskey("");
                    setErrorOnSubmit("");
                  }}
                  className={`flex items-center justify-center gap-2 h-12 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer active:scale-95 ${
                    role === "Admin"
                      ? "bg-amber-500 text-slate-950 shadow-md font-black"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                  }`}
                >
                  <Shield className="h-4 w-4" />
                  Admin Pengelola
                </button>
              </div>
            </div>

            {/* Password input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {role === "User" ? "Kata Kunci Motivasi (User Passkey)" : "Sandi Pengelola (Admin Passkey)"}
                </label>
              </div>

              <div className="relative rounded-xl shadow-sm h-12">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Key className="h-4.5 w-4.5 text-slate-500" />
                </div>
                <input
                  type="text"
                  value={passkey}
                  onChange={(e) => {
                    setPasskey(e.target.value);
                    setErrorOnSubmit("");
                  }}
                  placeholder={
                    role === "User" ? "Masukkan AKU HEBAT SOBAT FINORA" : "Masukkan kata sandi admin"
                  }
                  className="block w-full h-full pl-10 pr-12 bg-slate-950 hover:bg-slate-950/80 focus:bg-slate-950 border border-slate-800 focus:border-amber-500/80 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono text-xs md:text-sm text-slate-100 placeholder-slate-650 transition-all"
                  required
                />
                {role === "User" && (
                  <button
                    type="button"
                    onClick={handleCopyHint}
                    title="Salin kata sandi cepat"
                    className="absolute inset-y-0 right-0 w-12 h-12 flex items-center justify-center text-slate-500 hover:text-amber-500 transition-colors cursor-pointer active:scale-95"
                  >
                    {isCopied ? <Check className="h-4.5 w-4.5 text-emerald-500" /> : <Copy className="h-4.5 w-4.5" />}
                  </button>
                )}
              </div>

              {/* Dynamic Hint Display bar */}
              {role === "User" && (
                <div className="mt-4 flex items-center justify-between text-xs bg-slate-950/85 border border-slate-805 rounded-xl p-3">
                  <div className="font-mono text-slate-450 text-[11px] leading-tight flex-1 pr-2">
                    Sandi valid: <strong className="text-amber-550 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded font-black">{USER_PASS_KEY}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoFill}
                    className="h-10 text-slate-950 font-black bg-amber-500 hover:bg-amber-400 hover:shadow-xs px-4 rounded-lg text-[11px] tracking-wide active:scale-95 cursor-pointer transition-all shrink-0"
                  >
                    Isi Otomatis
                  </button>
                </div>
              )}
            </div>

            {/* Error messaging wrapper */}
            <AnimatePresence mode="wait">
              {errorOnSubmit && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  id="login-error"
                  className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-semibold"
                >
                  {errorOnSubmit}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit button */}
            <button
              type="submit"
              id="login-submit-btn"
              className="w-full h-12 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs uppercase tracking-widest transition-all duration-150 transform active:scale-[0.97] shadow-lg shadow-amber-500/15 cursor-pointer flex items-center justify-center"
            >
              Autentikasi & Masuk Portal
            </button>

            {/* Divider */}
            <div className="relative my-4 flex items-center justify-center">
              <div className="absolute inset-x-0 h-[1px] bg-slate-800" />
              <span className="relative bg-slate-900 px-3 text-[10px] uppercase font-mono font-black text-slate-500 tracking-wider">
                Atau Autentikasi Gmail
              </span>
            </div>

            {/* Google Login button */}
            <button
              type="button"
              disabled={googleLoading}
              onClick={handleGoogleLogin}
              className="w-full h-12 bg-white hover:bg-slate-50 text-slate-900 font-extrabold rounded-xl text-xs uppercase tracking-widest transition-all duration-150 transform active:scale-[0.97] shadow-lg shadow-white/5 cursor-pointer flex items-center justify-center gap-2.5"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.62 0 3.08.56 4.22 1.65l3.17-3.17C17.47 1.69 14.93 1 12 1 7.37 1 3.4 3.66 1.48 7.57l3.78 2.93C6.15 7.42 8.84 5.04 12 5.04z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.45h6.45c-.28 1.47-1.11 2.72-2.35 3.56l3.66 2.84c2.14-1.97 3.38-4.87 3.38-8.5z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.26 14.5c-.24-.72-.37-1.49-.37-2.28s.13-1.56.37-2.28L1.48 7.01C.53 8.92 0 11.05 0 13.3c0 2.25.53 4.38 1.48 6.29l3.78-2.93c-.24-.43-.4-.9-.4-1.4c0-.28.05-.55.12-.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.24 0 5.97-1.07 7.96-2.92l-3.66-2.84c-1.1.74-2.52 1.18-4.3 1.18-3.16 0-5.85-2.38-6.74-5.46L1.48 15.9C3.4 19.81 7.37 23.1 12 23z"
                />
              </svg>
              {googleLoading ? "Menghubungkan..." : "Masuk dengan Google (Google Sign-In)"}
            </button>
          </form>
        </div>

        {/* Footer info branding block */}
        <div className="bg-slate-950/50 py-4 px-8 border-t border-slate-800 text-center text-[9px] text-slate-500 tracking-widest uppercase font-mono">
          Ekosistem Edukasi Komunitas FINORA © 2026
        </div>
      </motion.div>
    </div>
  );
}

