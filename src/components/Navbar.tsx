import React, { useState } from "react";
import { LogOut, Shield, User, GraduationCap, Sparkles, Sun, Moon, Home, Tv, Music, AlertCircle } from "lucide-react";
import { UserRole } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface NavbarProps {
  role: UserRole;
  username: string;
  onLogout: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  activeTab: "home" | "webinar" | "anthem" | "admin";
  setActiveTab: (tab: "home" | "webinar" | "anthem" | "admin") => void;
}

export default function Navbar({
  role,
  username,
  onLogout,
  theme,
  onToggleTheme,
  activeTab,
  setActiveTab,
}: NavbarProps) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const isDark = theme === "dark";

  // Navigation Items
  const navItems: Array<{ id: "home" | "webinar" | "anthem" | "admin"; label: string; icon: typeof Home }> = [
    { id: "home", label: "Beranda", icon: Home },
    { id: "webinar", label: "Webinar", icon: Tv },
    { id: "anthem", label: "Anthem", icon: Music },
  ];

  // If Admin role, add admin panel configuration tab
  if (role === "Admin") {
    navItems.push({ id: "admin" as const, label: "Admin", icon: Shield });
  }

  return (
    <>
      {/* ----------------- MOBILE/SMARTPHONE HEADER (Top Bar) ----------------- */}
      <header
        className={`sticky top-0 z-40 md:hidden backdrop-blur-md border-b shadow-md transition-all duration-300 h-16 flex items-center justify-between px-4 ${
          isDark ? "bg-slate-900/90 border-slate-800 text-white" : "bg-white/90 border-slate-200 text-slate-800"
        }`}
      >
        {/* Brand Logo */}
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-amber-500/10">
            <GraduationCap className="h-5 w-5 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-display font-black text-sm tracking-tight leading-none">
              FINORA <span className="text-amber-500 font-bold">EduHub</span>
            </h1>
            <span className={`text-[8px] font-mono uppercase tracking-widest ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Community Portal
            </span>
          </div>
        </div>

        {/* Quick controls: theme switcher & profile/logout */}
        <div className="flex items-center gap-1">
          {/* Theme Toggler (Min 48px touch target) */}
          <button
            onClick={onToggleTheme}
            title={isDark ? "Mode Terang" : "Mode Gelap"}
            className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all active:scale-90 cursor-pointer ${
              isDark ? "text-amber-400 hover:bg-slate-800/80" : "text-amber-600 hover:bg-slate-100"
            }`}
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Logout (Min 48px touch target) */}
          <button
            onClick={() => setShowLogoutConfirm(true)}
            title="Keluar Akun"
            className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all active:scale-90 cursor-pointer ${
              isDark ? "text-slate-400 hover:text-rose-400 hover:bg-rose-500/10" : "text-slate-600 hover:text-rose-600 hover:bg-rose-50"
            }`}
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* ----------------- MOBILE/SMARTPHONE BOTTOM BAR NAVIGATION ----------------- */}
      <nav
        className={`fixed bottom-0 left-0 right-0 z-50 md:hidden border-t shadow-2xl transition-all duration-300 backdrop-blur-lg pb-safe ${
          isDark ? "bg-slate-900/95 border-slate-800" : "bg-white/95 border-slate-205"
        }`}
      >
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="flex-1 h-full flex flex-col items-center justify-center relative touch-manipulation cursor-pointer group"
                style={{ minWidth: "48px", minHeight: "48px" }} // Explicit Material target representation
              >
                {/* Active Indicator Backdrop Dot */}
                {isActive && (
                  <span className="absolute top-1.5 w-8 h-1 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />
                )}

                <Icon
                  className={`h-5 w-5 transition-all duration-200 group-active:scale-75 ${
                    isActive
                      ? "text-amber-500 scale-110"
                      : isDark
                      ? "text-slate-400 hover:text-slate-200"
                      : "text-slate-550 hover:text-slate-900"
                  }`}
                />
                
                <span
                  className={`text-[9px] font-bold tracking-tight mt-1 transition-all duration-200 ${
                    isActive
                      ? "text-amber-500 font-black scale-105"
                      : isDark
                      ? "text-slate-450"
                      : "text-slate-600"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ----------------- TABLET & DESKTOP SIDEBAR NAVIGATION ----------------- */}
      <aside
        className={`hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-64 lg:w-72 border-r shadow-2xl z-30 transition-all duration-300 p-6 overflow-y-auto ${
          isDark ? "bg-slate-900 border-slate-850 text-white" : "bg-white border-slate-200 text-slate-800"
        }`}
      >
        {/* Luxury Brand Logo Header */}
        <div className="flex items-center gap-3.5 mb-8">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-xl shadow-amber-500/20 active:rotate-12 transition-transform cursor-pointer">
            <GraduationCap className="h-6 w-6 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className={`font-display text-lg lg:text-xl font-black tracking-tight ${isDark ? "text-white" : "text-slate-950"}`}>
                FINORA <span className="text-amber-500">EduHub</span>
              </span>
              <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
            </div>
            <p className={`text-[9px] font-mono tracking-widest uppercase font-semibold ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              KNOWLEDGE HUB • INDONESIA
            </p>
          </div>
        </div>

        {/* Member Profile Card (Material Touch) */}
        <div
          className={`p-4 rounded-2xl border transition-all duration-300 mb-8 flex items-center gap-3 relative overflow-hidden group ${
            isDark ? "bg-slate-950/80 border-slate-800/80" : "bg-slate-50 border-slate-150"
          }`}
        >
          {/* Background overlay flare */}
          <div className="absolute -right-5 -bottom-5 w-20 h-20 bg-amber-500/5 rounded-full blur-xl pointer-events-none transition-transform group-hover:scale-155" />
          
          <div className="relative">
            <div className="h-11 w-11 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 font-extrabold text-base shadow-sm font-display">
              {username.slice(0, 2).toUpperCase()}
            </div>
            {/* Live Indicator pulse */}
            <span className="absolute bottom-0 right-0 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border border-white dark:border-slate-950"></span>
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className={`text-xs font-black truncate ${isDark ? "text-amber-400" : "text-slate-950"}`}>
              {username}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              {role === "Admin" ? (
                <span className="text-[8px] font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 uppercase tracking-widest">
                  Administrator
                </span>
              ) : (
                <span className="text-[8px] font-bold text-slate-400 bg-slate-400/10 px-1.5 py-0.5 rounded border border-slate-405 uppercase tracking-widest">
                  Sobat FINORA
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="space-y-1.5 flex-1">
          <p className={`text-[10px] font-bold uppercase tracking-widest px-2.5 mb-3 ${isDark ? "text-slate-500" : "text-slate-405"}`}>
            Menu Utama Portal
          </p>
          
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 rounded-xl font-bold transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                  isActive
                    ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/10"
                    : isDark
                    ? "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                    : "text-slate-650 hover:text-slate-950 hover:bg-slate-100"
                }`}
                style={{ minHeight: "48px" }} // Minimum Material Touch standard height
              >
                <Icon className={`h-5 w-5 shrink-0 ${isActive ? "text-slate-950" : "text-amber-500"}`} />
                <span className="text-sm font-sans tracking-tight">{item.label}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-6 rounded-full bg-slate-950" />
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom actions slot inside Sidebar */}
        <div className="space-y-4 pt-6 border-t border-slate-800 dark:border-slate-800">
          {/* Desktop Inline Theme Toggler button */}
          <button
            onClick={onToggleTheme}
            className={`w-full flex items-center justify-between px-4 rounded-xl border text-xs font-bold font-sans transition-all active:scale-[0.98] cursor-pointer ${
              isDark 
                ? "bg-slate-950 text-slate-300 border-slate-850 hover:bg-slate-800" 
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
            style={{ minHeight: "48px" }}
          >
            <span className="flex items-center gap-2.5">
              {isDark ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5 text-amber-600" />}
              <span>Mode {isDark ? "Terang" : "Gelap"}</span>
            </span>
            <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${isDark ? "bg-slate-900 border-slate-800 text-slate-550" : "bg-white border-slate-250 text-slate-450"}`}>
              {isDark ? "DARK" : "LIGHT"}
            </span>
          </button>

          {/* Logout button layout */}
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className={`w-full flex items-center gap-3.5 px-4 rounded-xl font-bold transition-all active:scale-[0.98] cursor-pointer text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20`}
            style={{ minHeight: "48px" }}
          >
            <LogOut className="h-4.5 w-4.5 text-rose-500" />
            <span className="text-sm">Keluar Akun</span>
          </button>
        </div>
      </aside>

      {/* GORGEOUS NATIVE-LIKE CONFIRMATION MODAL */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutConfirm(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            
            {/* Modal Dialog Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className={`relative w-full max-w-sm rounded-3xl p-6 border shadow-2xl z-50 overflow-hidden ${
                isDark ? "bg-slate-900 border-slate-800 text-white animate-fade-in" : "bg-white border-slate-200 text-slate-800 shadow-sm"
              }`}
            >
              {/* Gold/Orange Accent Flare */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 to-orange-600" />
              
              <div className="flex flex-col items-center text-center mt-2">
                <div className="h-14 w-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 mb-4">
                  <LogOut className="h-7 w-7" />
                </div>
                
                <h3 className={`font-display font-black text-lg tracking-tight ${isDark ? "text-white" : "text-slate-950"}`}>
                  Keluar dari FINORA?
                </h3>
                <p className={`text-xs mt-2 leading-relaxed max-w-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  Sesi belajar Anda akan berakhir. Anda harus memasukkan kata sandi kembali untuk masuk ke EduHub di lain waktu.
                </p>

                {/* Grid controls (Target 48px heights) */}
                <div className="grid grid-cols-2 gap-3 w-full mt-6">
                  <button
                    type="button"
                    onClick={() => setShowLogoutConfirm(false)}
                    className={`h-12 flex items-center justify-center text-xs font-bold rounded-xl border transition-all active:scale-[0.97] cursor-pointer ${
                      isDark
                        ? "bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300"
                        : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-750"
                    }`}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowLogoutConfirm(false);
                      onLogout();
                    }}
                    className="h-12 flex items-center justify-center text-xs font-black rounded-xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white shadow-lg shadow-rose-500/20 transition-all active:scale-[0.97] cursor-pointer"
                  >
                    Ya, Keluar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
