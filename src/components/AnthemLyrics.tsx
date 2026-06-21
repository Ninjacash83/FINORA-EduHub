import React, { useState, useEffect, useRef } from "react";
import { Music, Sparkles, Volume2, Quote, Flame, Heart, Play, Pause, Settings, Check, RefreshCw } from "lucide-react";
import { FINORA_ANTHEM } from "../data";
import { UserRole } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { saveAnthemUrlToFirestore, fetchAnthemUrlFromFirestore } from "../firebase";

interface AnthemLyricsProps {
  role: UserRole;
  theme: "light" | "dark";
  firebaseSync?: boolean;
}

export default function AnthemLyrics({ role, theme, firebaseSync }: AnthemLyricsProps) {
  const isDark = theme === "dark";
  const [isPlayingAnthem, setIsPlayingAnthem] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<string>("Tumbuh Bersama dalam Ekosistem Digital");
  const [heartCount, setHeartCount] = useState(0);

  // Load custom anthem audio from localStorage or use a default premium synthesized backtrack representation
  const [anthemAudioUrl, setAnthemAudioUrl] = useState<string>(() => {
    return (
      localStorage.getItem("finora_anthem_audio_url") ||
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3"
    );
  });

  const [showMusicSettings, setShowMusicSettings] = useState(false);
  const [tempUrl, setTempUrl] = useState(anthemAudioUrl);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Manage Playback & Syncing with State
  useEffect(() => {
    if (!audioRef.current) return;
    
    if (isPlayingAnthem) {
      audioRef.current.play().catch((err) => {
        console.warn("Auto-play blocked or audio source error", err);
        setIsPlayingAnthem(false);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlayingAnthem]);

  // If the audio URL changes, pause current play and load new one
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.load();
      if (isPlayingAnthem) {
        audioRef.current.play().catch(() => setIsPlayingAnthem(false));
      }
    }
  }, [anthemAudioUrl]);

  // Load custom anthem URL from firestore if firebaseSync is true
  useEffect(() => {
    if (firebaseSync) {
      fetchAnthemUrlFromFirestore().then((url) => {
        if (url) {
          setAnthemAudioUrl(url);
          setTempUrl(url);
          localStorage.setItem("finora_anthem_audio_url", url);
        }
      }).catch((err) => console.error("Failed to load anthem from Firestore:", err));
    }
  }, [firebaseSync]);

  const triggerMotivationQuote = (lineText: string) => {
    setSelectedQuote(lineText);
  };

  const handleSaveMusicUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setAnthemAudioUrl(tempUrl);
    localStorage.setItem("finora_anthem_audio_url", tempUrl);
    setSaveSuccess(true);

    if (firebaseSync) {
      saveAnthemUrlToFirestore(tempUrl).catch((err) =>
        console.error("Failed to save anthem to Firestore:", err)
      );
    }

    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <div id="anthem-lyrics-section" className={`rounded-3xl p-6 sm:p-8 border shadow-xl overflow-hidden relative transition-all duration-350 ${
      isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
    }`}>
      
      {/* Real HTML5 Hidden Audio Stream */}
      <audio
        ref={audioRef}
        src={anthemAudioUrl}
        loop
        preload="auto"
        onEnded={() => setIsPlayingAnthem(false)}
      />

      {/* Absolute Decorative Aura */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-radial from-amber-500/5 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-radial from-orange-500/5 to-transparent pointer-events-none" />

      {/* Section Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5 mb-6 ${
        isDark ? "border-slate-800" : "border-slate-100"
      }`}>
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/20">
            Internal Corporate Hymn
          </span>
          <h3 className={`font-display font-extrabold text-xl sm:text-2xl tracking-tight mt-2 flex items-center gap-2 ${
            isDark ? "text-white" : "text-slate-950"
          }`}>
            <Music className="h-5 w-5 text-amber-500 shrink-0" />
            Lirik Lagu Anthem FINORA
          </h3>
          <p className={`text-xs mt-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            Nyanyikan bersama untuk menyalakan tekad & menyelaraskan visi tumbuh berkelimpahan.
          </p>
        </div>

        {/* Brand sound controller actions */}
        <div className="flex items-center gap-2">
          
          {/* Settings gear toggle for Admin only to customize Anthem Song */}
          {role === "Admin" && (
            <button
              onClick={() => {
                setShowMusicSettings(!showMusicSettings);
                setTempUrl(anthemAudioUrl);
              }}
              title="Pengaturan Lagu Anthem (Admin)"
              className={`p-2.5 rounded-xl border transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
                showMusicSettings
                  ? "bg-amber-500 text-slate-950 border-amber-500"
                  : isDark
                  ? "bg-slate-950 hover:bg-slate-850 text-slate-300 border-slate-850"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-205"
              }`}
            >
              <Settings className={`h-4 w-4 ${showMusicSettings ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Set Musik</span>
            </button>
          )}

          {/* Master Song Play button */}
          <button
            onClick={() => setIsPlayingAnthem(!isPlayingAnthem)}
            className={`flex items-center gap-2 text-xs font-bold py-2.5 px-4 rounded-xl transition-all active:scale-95 cursor-pointer ${
              isPlayingAnthem
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/15"
                : isDark
                ? "bg-slate-950 hover:bg-slate-850 text-slate-300 border-slate-850"
                : "bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-250"
            }`}
          >
            {isPlayingAnthem ? (
              <>
                <Pause className="h-4 w-4 text-slate-950 animate-pulse" />
                Matikan Musik
              </>
            ) : (
              <>
                <Play className="h-4 w-4 text-amber-500" />
                Putar Musik Hymn
              </>
            )}
          </button>

          <button
            onClick={() => setHeartCount((prev) => prev + 1)}
            className={`p-2.5 rounded-xl transition-all duration-150 active:scale-90 flex items-center gap-1.5 cursor-pointer border ${
              isDark 
                ? "bg-slate-950 hover:bg-rose-500/10 text-rose-500 border-slate-850" 
                : "bg-slate-50 hover:bg-rose-500/10 text-rose-600 border-slate-200"
            }`}
            title="Dukung Semangat FINORA"
          >
            <Heart className={`h-4 w-4 text-rose-500 ${heartCount > 0 ? "fill-rose-500 animate-bounce" : ""}`} />
            {heartCount > 0 && <span className="text-xs font-bold font-mono text-rose-600">{heartCount}</span>}
          </button>
        </div>
      </div>

      {/* Admin Settings overlay panel for custom MP3 link */}
      <AnimatePresence>
        {showMusicSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={`overflow-hidden rounded-2xl mb-6 p-4 border transition-all duration-300 ${
              isDark ? "bg-slate-950 border-amber-500/20" : "bg-amber-50/50 border-amber-500/30"
            }`}
          >
            <h4 className={`text-xs font-extrabold uppercase tracking-wide flex items-center gap-2 ${
              isDark ? "text-amber-400" : "text-amber-800"
            }`}>
              <Settings className="h-4 w-4 animate-spin text-amber-500" />
              Sesuaikan Tautan File Lagu Internal Hymn (Admin Only)
            </h4>
            <p className="text-[11px] text-slate-500 mt-1">
              Ganti dengan tautan file audio (MP3/WAV) resmi FINORA agar sewaktu Sobat klik &ldquo;Putar Musik&ldquo;, lagu Anda langsung keluar berkumandang secara otomatis.
            </p>

            <form onSubmit={handleSaveMusicUrl} className="mt-3 flex gap-2">
              <input
                type="url"
                required
                value={tempUrl}
                onChange={(e) => setTempUrl(e.target.value)}
                placeholder="https://tautan-file-lagu-anda.mp3"
                className={`flex-1 text-xs px-3 py-2 rounded-xl transition-all focus:outline-none focus:border-amber-500/80 ${
                  isDark
                    ? "bg-slate-900 border-slate-800 text-slate-100 placeholder-slate-600"
                    : "bg-white border-slate-200 text-slate-800 placeholder-slate-400"
                }`}
              />
              <button
                type="submit"
                className="text-[11px] font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-xl flex items-center gap-1 shadow-md cursor-pointer transition-all active:scale-95 shrink-0"
              >
                {saveSuccess ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Tersimpan!
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Hubungkan Musik
                  </>
                )}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main double column: Active Quote / Wave + Lyric Verses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Visual Rhythm Board (5 cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          <div className={`rounded-2xl p-5 border relative overflow-hidden flex flex-col justify-between min-h-[220px] transition-all duration-350 ${
            isDark ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-150 text-slate-900"
          }`}>
            <div className={`absolute top-0 right-0 p-3 text-[10px] uppercase font-mono tracking-widest ${
              isDark ? "text-slate-600" : "text-slate-400"
            }`}>
              Anthem Echo Board
            </div>
            
            <div className="space-y-2 relative z-10">
              <Quote className="h-8 w-8 text-amber-500 opacity-60" />
              <AnimatePresence mode="wait">
                <motion.p
                  key={selectedQuote}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`font-display font-extrabold text-base md:text-lg italic leading-relaxed tracking-tight ${
                    isDark ? "text-slate-100" : "text-slate-800"
                  }`}
                >
                  &ldquo;{selectedQuote}&rdquo;
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Simulated Animated Equalizer waves that react to active player switch - Golden theme */}
            <div className="mt-6">
              <div className="flex items-end gap-1.5 h-12">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((i) => {
                  let animationDur = 0.5 + Math.random() * 1.5;
                  return (
                    <motion.div
                      key={i}
                      animate={isPlayingAnthem ? { height: ["12px", "48px", "8px", "24px", "12px"] } : { height: "4px" }}
                      transition={{
                        repeat: Infinity,
                        duration: animationDur,
                        ease: "easeOut"
                      }}
                      className={`flex-1 rounded-t-xs ${
                        i % 3 === 0
                          ? "bg-amber-500"
                          : i % 2 === 0
                          ? "bg-orange-500"
                          : "bg-amber-400"
                      }`}
                    />
                  );
                })}
              </div>
              
              <div className={`flex justify-between items-center mt-2.5 pt-2.5 border-t text-[10px] font-mono ${
                isDark ? "border-slate-900 text-slate-500" : "border-slate-200 text-slate-550"
              }`}>
                <span className="flex items-center gap-1 font-bold">
                  <Volume2 className="h-3 w-3 text-amber-400 animate-pulse animate-duration-1000" />
                  {isPlayingAnthem ? "Lagu Utama Sedang Berkumandang" : "Hymn: Mati"}
                </span>
                <span>FINORA BEAT v4.5</span>
              </div>
            </div>
          </div>

          <div className={`rounded-2xl p-4 border flex items-start gap-3 transition-all duration-350 ${
            isDark ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-150"
          }`}>
            <Flame className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className={`text-xs font-bold ${isDark ? "text-amber-400" : "text-amber-700"}`}>Tahukah Sobat?</p>
              <p className={`text-[11px] mt-1 leading-relaxed ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Frasa <span className="font-semibold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded font-mono">&quot;AKU HEBAT SOBAT FINORA&quot;</span> adalah deklarasi mental positif yang sekaligus berfungsi sebagai kata sandi pintu masuk aplikasi Anda. Deklarasi ini memprogram alam bawah sadar untuk mencapai sukses finansial.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Complete verses with scrollability & click to quotes (7 cols) */}
        <div className="lg:col-span-7 space-y-4 max-h-[420px] overflow-y-auto pr-2 scrollbar-thin">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FINORA_ANTHEM.map((section, idx) => {
              const isReff = section.type === "Reff";
              const isClosing = section.type === "Penutup";
              
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border transition-all ${
                    isReff
                      ? isDark
                        ? "bg-amber-500/5 hover:bg-amber-500/10 border-amber-500/20"
                        : "bg-amber-500/5 hover:bg-amber-500/10 border-amber-200"
                      : isClosing
                      ? "bg-gradient-to-br from-amber-500 to-orange-600 text-slate-950 border-transparent col-span-1 md:col-span-2 shadow-lg shadow-amber-500/5"
                      : isDark
                      ? "bg-slate-950/40 hover:bg-slate-950 border-slate-850 hover:border-slate-800"
                      : "bg-slate-50 hover:bg-slate-100/80 border-slate-150"
                  }`}
                >
                  {/* Verse label header */}
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${
                      isClosing ? "text-slate-950" : isReff ? "text-amber-500 font-extrabold" : isDark ? "text-slate-400" : "text-slate-500 font-extrabold"
                    }`}>
                      {section.title}
                    </span>
                    <Sparkles className={`h-3 w-3 ${isClosing ? "text-slate-950 animate-pulse" : isReff ? "text-amber-500 animate-pulse" : "text-slate-600"}`} />
                  </div>

                  {/* Lyrics text bulleted lines */}
                  <div className="space-y-1.5 font-sans">
                    {section.lines.map((line, lIdx) => (
                      <p
                        key={lIdx}
                        onClick={() => triggerMotivationQuote(line)}
                        title="Klik untuk tampilkan di papan motivasi"
                        className={`text-xs md:text-sm font-bold leading-relaxed tracking-tight cursor-pointer hover:underline transition-colors decoration-dashed ${
                          isClosing
                            ? "text-slate-950 font-extrabold hover:text-slate-900"
                            : isReff
                            ? isDark
                              ? "text-slate-200 hover:text-amber-400"
                              : "text-slate-800 hover:text-amber-600"
                            : isDark
                            ? "text-slate-400 hover:text-amber-500"
                            : "text-slate-600 hover:text-amber-600"
                        }`}
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
