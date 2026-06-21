import React, { useState, useEffect } from "react";
import { UserSession, Video, UserRole } from "./types";
import { DEFAULT_VIDEOS } from "./data";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import WebinarLibrary from "./components/WebinarLibrary";
import AnthemLyrics from "./components/AnthemLyrics";
import AdminPanel from "./components/AdminPanel";
import { Sparkles, Trophy, BookOpen, GraduationCap, Shield, ArrowRight, Play } from "lucide-react";
import { motion } from "motion/react";
import { 
  fetchVideosFromFirestore, 
  fetchCategoriesFromFirestore, 
  saveVideoToFirestore, 
  deleteVideoFromFirestore, 
  saveCategoryToFirestore, 
  deleteCategoryFromFirestore, 
  seedInitialFirestoreData,
  auth,
  logoutFirebase,
  fetchAnthemUrlFromFirestore,
  saveAnthemUrlToFirestore
} from "./firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";

export default function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [activeTab, setActiveTab] = useState<"home" | "webinar" | "anthem" | "admin">("home");

  // Firebase configuration and sync states
  const [firebaseSync, setFirebaseSync] = useState<boolean>(() => {
    const saved = localStorage.getItem("finora_firebase_sync");
    // Default to true if not set (so it is active automatically for everyone, including friends viewing via shared links)
    return saved !== null ? saved === "true" : true;
  });
  const [isFirebaseLoading, setIsFirebaseLoading] = useState<boolean>(false);

  // Categories Master List state, synced from localStorage
  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem("finora_categories");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error("Error parsing saved categories", e);
      }
    }
    return [
      "Tutorial dan panduan penggunaan Aplikasi FINORA",
      "Edukasi transaksi digital dan PPOB",
      "Informasi produk dan layanan FINORA",
      "Kisah inspiratif Sobat FINORA",
      "Pelatihan dan pengembangan komunitas",
      "Update program, promo, dan event terbaru",
      "Motivasi, mindset, dan pertumbuhan diri",
      "Inovasi teknologi untuk masa depan digital"
    ];
  });

  // Sync state with cloud firestore if active
  const syncWithFirebase = async () => {
    setIsFirebaseLoading(true);
    try {
      const fbCategories = await fetchCategoriesFromFirestore();
      const fbVideos = await fetchVideosFromFirestore();
      const fbAnthem = await fetchAnthemUrlFromFirestore();

      if (fbCategories === null || fbVideos === null) {
        console.warn("Could not retrieve Firestore database records because the client is offline/disconnected. Falling back to local storage caches.");
        const localCats = localStorage.getItem("finora_categories");
        if (localCats) {
          try {
            setCategories(JSON.parse(localCats));
          } catch (e) {}
        }
        const localVids = localStorage.getItem("finora_videos");
        if (localVids) {
          try {
            const parsed = JSON.parse(localVids);
            setVideos(parsed);
            if (parsed.length > 0) {
              setActiveVideo(parsed[0]);
            }
          } catch (e) {}
        }
        return;
      }

      if (fbCategories.length === 0 && fbVideos.length === 0) {
        // Cloud Firestore is empty, seed with current local state
        await seedInitialFirestoreData(videos, categories);
        const localAnthem = localStorage.getItem("finora_anthem_audio_url") || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3";
        await saveAnthemUrlToFirestore(localAnthem);
        console.log("Firebase Firestore seeded with current dataset successfully!");
      } else {
        // Overwrite local states with cloud data
        if (fbCategories.length > 0) {
          setCategories(fbCategories);
          localStorage.setItem("finora_categories", JSON.stringify(fbCategories));
        }

        const sortedVideos = fbVideos.map(v => ({
          id: Number(v.id),
          title: String(v.title),
          category: String(v.category),
          ytid: String(v.ytid || v.youtubeUrl || ""),
          imageUrl: String(v.imageUrl || v.thumbnailUrl || ""),
          documentUrl: String(v.documentUrl || "")
        })).sort((a, b) => a.id - b.id);
        
        setVideos(sortedVideos);
        localStorage.setItem("finora_videos", JSON.stringify(sortedVideos));
        if (sortedVideos.length > 0) {
          setActiveVideo(sortedVideos[0]);
        } else {
          setActiveVideo(null);
        }

        if (fbAnthem) {
          localStorage.setItem("finora_anthem_audio_url", fbAnthem);
        }
      }
    } catch (err) {
      console.error("Failed to sync/seed Firebase Firestore:", err);
    } finally {
      setIsFirebaseLoading(false);
    }
  };

  useEffect(() => {
    if (firebaseSync) {
      syncWithFirebase();
    }
  }, [firebaseSync]);

  useEffect(() => {
    // Listen to Firebase auth to automatically initialize sessions for Gmail users
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const isAdmin = user.email === "jurusninjacash@gmail.com";
        const newSession: UserSession = { 
          role: isAdmin ? "Admin" : "User", 
          isLoggedIn: true, 
          username: user.displayName || user.email || "Sobat FINORA"
        };
        setSession(newSession);
        localStorage.setItem("finora_session", JSON.stringify(newSession));
      }
    });
    return () => unsubscribe();
  }, []);

  const handleAddCategory = (newCat: string) => {
    const cleaned = newCat.trim();
    if (!cleaned) return;
    if (categories.some(c => c.toLowerCase() === cleaned.toLowerCase())) return;
    const updated = [...categories, cleaned];
    setCategories(updated);
    localStorage.setItem("finora_categories", JSON.stringify(updated));

    if (firebaseSync) {
      saveCategoryToFirestore(cleaned).catch(err => console.error("Firebase save category failed:", err));
    }
  };

  const handleUpdateCategory = (oldCat: string, newCat: string) => {
    const cleanedOld = oldCat.trim();
    const cleanedNew = newCat.trim();
    if (!cleanedNew || cleanedOld === cleanedNew) return;

    const updatedCategories = categories.map(c => c === cleanedOld ? cleanedNew : c);
    setCategories(updatedCategories);
    localStorage.setItem("finora_categories", JSON.stringify(updatedCategories));

    // Cascade change: Rename category on any videos referencing the old name
    const savedVideos = localStorage.getItem("finora_videos");
    let currentVideos = videos;
    if (savedVideos) {
      try {
        currentVideos = JSON.parse(savedVideos);
      } catch (err) {
        console.error("error fetching master videos", err);
      }
    }
    const updatedVideos = currentVideos.map(v => v.category === cleanedOld ? { ...v, category: cleanedNew } : v);
    setVideos(updatedVideos);
    localStorage.setItem("finora_videos", JSON.stringify(updatedVideos));

    if (activeVideo && activeVideo.category === cleanedOld) {
      setActiveVideo({ ...activeVideo, category: cleanedNew });
    }

    if (firebaseSync) {
      saveCategoryToFirestore(cleanedNew)
        .then(() => deleteCategoryFromFirestore(cleanedOld))
        .catch(err => console.error("Firebase update category failed:", err));

      updatedVideos.forEach(v => {
        if (v.category === cleanedNew) {
          saveVideoToFirestore(v).catch(err => console.error("Firebase cascade video update failed:", err));
        }
      });
    }
  };

  const handleDeleteCategory = (catToDelete: string) => {
    const cleaned = catToDelete.trim();
    if (categories.length <= 1) return;
    const updatedCategories = categories.filter(c => c !== cleaned);
    setCategories(updatedCategories);
    localStorage.setItem("finora_categories", JSON.stringify(updatedCategories));

    // Cascade change: Reassign any webinars belonging to the deleted category to first category
    const fallbackCategory = updatedCategories[0];
    const savedVideos = localStorage.getItem("finora_videos");
    let currentVideos = videos;
    if (savedVideos) {
      try {
        currentVideos = JSON.parse(savedVideos);
      } catch (err) {
        console.error("error fetching master videos", err);
      }
    }
    const updatedVideos = currentVideos.map(v => v.category === cleaned ? { ...v, category: fallbackCategory } : v);
    setVideos(updatedVideos);
    localStorage.setItem("finora_videos", JSON.stringify(updatedVideos));

    if (activeVideo && activeVideo.category === cleaned) {
      setActiveVideo({ ...activeVideo, category: fallbackCategory });
    }

    if (firebaseSync) {
      deleteCategoryFromFirestore(cleaned)
        .catch(err => console.error("Firebase delete category failed:", err));
      
      updatedVideos.forEach(v => {
        if (v.category === fallbackCategory) {
          saveVideoToFirestore(v).catch(err => console.error("Firebase cascade video reassign failed:", err));
        }
      });
    }
  };

  // Theme support
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    return (localStorage.getItem("finora_theme") as "light" | "dark") || "dark";
  });

  // Handler to toggle themes
  const handleToggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("finora_theme", nextTheme);
  };

  const isDark = theme === "dark";

  // 1. Load Session & Videos data from localStorage upon component mounting
  useEffect(() => {
    // Session load
    const savedSession = localStorage.getItem("finora_session");
    if (savedSession) {
      try {
        setSession(JSON.parse(savedSession));
      } catch (e) {
        console.error("Error parsing saved session", e);
      }
    }

    // Always load cached/default videos immediately on mount to prevent any blank screen or flickering
    const savedVideos = localStorage.getItem("finora_videos");
    if (savedVideos) {
      try {
        const parsed = JSON.parse(savedVideos);
        const hasOldCategories = parsed.some((v: any) => 
          v.category === "PPOB & Finansial" || 
          v.category === "Keamanan Data" || 
          v.category === "Motivasi Kerja" ||
          v.category === "Strategi Bisnis" ||
          v.category === "Marketing"
        );
        if (hasOldCategories) {
          setVideos(DEFAULT_VIDEOS);
          setActiveVideo(DEFAULT_VIDEOS[0]);
          localStorage.setItem("finora_videos", JSON.stringify(DEFAULT_VIDEOS));
        } else {
          setVideos(parsed);
          if (parsed.length > 0) {
            setActiveVideo(parsed[0]);
          }
        }
      } catch (e) {
        console.error("Error parsing saved videos", e);
        setVideos(DEFAULT_VIDEOS);
        setActiveVideo(DEFAULT_VIDEOS[0]);
        localStorage.setItem("finora_videos", JSON.stringify(DEFAULT_VIDEOS));
      }
    } else {
      setVideos(DEFAULT_VIDEOS);
      setActiveVideo(DEFAULT_VIDEOS[0]);
      localStorage.setItem("finora_videos", JSON.stringify(DEFAULT_VIDEOS));
    }
  }, []);

  // 2. Handle Login Success Action
  const handleLoginSuccess = (role: UserRole, username: string) => {
    const newSession: UserSession = { role, isLoggedIn: true, username };
    setSession(newSession);
    localStorage.setItem("finora_session", JSON.stringify(newSession));
    setActiveTab("home");
  };

  // 3. Handle Logout Action
  const handleLogout = () => {
    if (auth.currentUser) {
      logoutFirebase().catch(e => console.error("Error logging out from Firebase auth:", e));
    }
    setSession(null);
    localStorage.removeItem("finora_session");
    setActiveTab("home");
  };

  // 4. Handle Adding new Video (CRUD - Create)
  const handleAddVideo = (title: string, category: string, ytid: string, imageUrl?: string, documentUrl?: string) => {
    const nextId = videos.length > 0 ? Math.max(...videos.map((v) => v.id)) + 1 : 1;
    const newVideo: Video = { id: nextId, title, category, ytid, imageUrl, documentUrl };
    const updated = [...videos, newVideo];
    setVideos(updated);
    localStorage.setItem("finora_videos", JSON.stringify(updated));

    setActiveVideo(newVideo);
    setActiveTab("webinar");

    if (firebaseSync) {
      saveVideoToFirestore(newVideo).catch(err => console.error("Firebase add video failed:", err));
    }
  };

  // 5. Handle Editing / Updating video (CRUD - Update)
  const handleUpdateVideo = (id: number, title: string, category: string, ytid: string, imageUrl?: string, documentUrl?: string) => {
    const updatedVideo: Video = { id, title, category, ytid, imageUrl, documentUrl };
    const updated = videos.map((v) => (v.id === id ? updatedVideo : v));
    setVideos(updated);
    localStorage.setItem("finora_videos", JSON.stringify(updated));

    if (activeVideo?.id === id) {
      setActiveVideo(updatedVideo);
    }

    if (firebaseSync) {
      saveVideoToFirestore(updatedVideo).catch(err => console.error("Firebase update video failed:", err));
    }
  };

  // 6. Handle Deleting selective Video (CRUD - Delete)
  const handleDeleteVideo = (id: number) => {
    const updated = videos.filter((v) => v.id !== id);
    setVideos(updated);
    localStorage.setItem("finora_videos", JSON.stringify(updated));

    if (activeVideo?.id === id) {
      setActiveVideo(updated.length > 0 ? updated[0] : null);
    }

    if (firebaseSync) {
      deleteVideoFromFirestore(id).catch(err => console.error("Firebase delete video failed:", err));
    }
  };

  // 7. Handle Factory Resetting back to default seeds
  const handleResetFactorySeed = () => {
    setVideos(DEFAULT_VIDEOS);
    setActiveVideo(DEFAULT_VIDEOS[0]);
    localStorage.setItem("finora_videos", JSON.stringify(DEFAULT_VIDEOS));
  };

  // If session is absent, render the elegant Login Shield
  if (!session || !session.isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-6">
        <Login onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  // Quick helper to directly play video recommendations on Home Tab
  const handleQuickPlay = (video: Video) => {
    setActiveVideo(video);
    setActiveTab("webinar");
  };

  // Session exists: Render full dashboard experience inside FINORA EduHub
  return (
    <div className={`min-h-screen transition-all duration-350 ${
      isDark ? "bg-slate-950 text-slate-300" : "bg-slate-50 text-slate-800"
    }`}>
      
      {/* Adaptive Responsive Navigation Shell */}
      <Navbar 
        role={session.role} 
        username={session.username} 
        onLogout={handleLogout} 
        theme={theme}
        onToggleTheme={handleToggleTheme}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content body offset for Desktop Sidebar (md:pl-64 lg:pl-72) */}
      <main className="md:pl-64 lg:pl-72 transition-all duration-300 pb-28 md:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-8">
          
          {/* TAB VIEW 1: HOME/BERANDA DASHBOARD */}
          {activeTab === "home" && (
            <div className="space-y-8">
              {/* Welcome motivational Banner */}
              <motion.div
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border transition-all duration-350 ${
                  isDark 
                    ? "bg-gradient-to-br from-slate-900 via-slate-900 to-amber-955/20 border-slate-805 text-white" 
                    : "bg-gradient-to-br from-white to-amber-500/5 border-slate-200 text-slate-900"
                }`}
              >
                {/* Background shapes and sparks */}
                <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
                <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl -mb-16 pointer-events-none" />

                <div className="relative z-10 flex flex-col lg:flex-row items-col lg:items-center justify-between gap-6">
                  <div className="space-y-3.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-1.5 text-[10px] sm:text-xs text-amber-500 bg-amber-500/10 border border-amber-500/20 py-1.5 px-3 rounded-full font-bold uppercase tracking-wider">
                        <Trophy className="h-4 w-4 text-amber-500" />
                        Materi Pembelajaran Resmi
                      </span>
                      <span className={`font-mono text-xs font-bold ${isDark ? "text-slate-400" : "text-slate-500"}`}>• Portal Terisolasi</span>
                    </div>

                    <h1 className={`font-display font-black text-2xl sm:text-3.5xl lg:text-4xl leading-tight tracking-tight ${
                      isDark ? "text-white" : "text-slate-950"
                    }`}>
                      Selamat Datang di <span className="text-amber-500">FINORA EduHub</span>
                    </h1>
                    
                    <p className={`text-xs sm:text-sm leading-relaxed font-sans mt-2 ${
                      isDark ? "text-slate-400" : "text-slate-600"
                    }`}>
                      Halo, <strong className="text-amber-500 text-base font-extrabold">{session.username}</strong>! 
                      Kami mengisolasi materi berkualitas agar Anda terbebas dari distraksi perantara ataupun algoritma acak YouTube. 
                      Fokus belajar, tumbuh bersama ekosistem digital FINORA!
                    </p>
                  </div>

                  {/* Quick Stat badge elements */}
                  <div className="grid grid-cols-2 gap-3.5 w-full lg:w-auto shrink-0">
                    <div className={`p-4 border rounded-2xl flex flex-col justify-center ${
                      isDark ? "bg-slate-950/80 border-slate-850" : "bg-slate-100/50 border-slate-200 shadow-xs"
                    }`}>
                      <BookOpen className="h-5 w-5 text-amber-500 mb-1" />
                      <span className={`block text-2xl font-extrabold font-mono ${isDark ? "text-white" : "text-slate-950"}`}>
                        {videos.length}
                      </span>
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Materi Webinar</span>
                    </div>
                    <div className={`p-4 border rounded-2xl flex flex-col justify-center ${
                      isDark ? "bg-slate-950/80 border-slate-850" : "bg-slate-100/50 border-slate-200 shadow-xs"
                    }`}>
                      <GraduationCap className="h-5 w-5 text-amber-500 mb-1" />
                      <span className={`block text-2xl font-extrabold font-mono ${isDark ? "text-white" : "text-slate-950"}`}>
                        100%
                      </span>
                      <span className="text-[10px] text-amber-600 uppercase tracking-widest font-bold">Bebas Distraksi</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Bento Grid: Tips & Latest Webinar highlight boxes */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                
                {/* Board 1: Pillars value statements */}
                <motion.div
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className={`rounded-3xl p-6 border shadow-xl flex flex-col justify-between ${
                    isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-150 shadow-sm"
                  }`}
                  style={{ minHeight: "360px" }}
                >
                  <div>
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">EduHub Advantage</span>
                    <h2 className={`font-display font-extrabold text-lg sm:text-xl tracking-tight mt-1 mb-4 ${
                      isDark ? "text-white" : "text-slate-950"
                    }`}>
                      3 Pilar Pembelajaran FINORA
                    </h2>
                    
                    <ul className="space-y-4">
                      <li className="flex gap-3">
                        <div className="h-10 w-10 shrink-0 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 font-extrabold">
                          1
                        </div>
                        <div>
                          <p className={`text-xs font-bold ${isDark ? "text-slate-200" : "text-slate-900"}`}>Tanpa Algoritma Rekomendasi Pengganggu</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 font-sans leading-relaxed">Fokus visual Anda tidak akan dirusak oleh iklan banner, pop-up, ataupun limpahan umpan video non-edukasi lainnya.</p>
                        </div>
                      </li>
                      <li className="flex gap-3">
                        <div className="h-10 w-10 shrink-0 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 font-extrabold">
                          2
                        </div>
                        <div>
                          <p className={`text-xs font-bold ${isDark ? "text-slate-200" : "text-slate-900"}`}>Menebar Manfaat dan Aksi Komunitas</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 font-sans leading-relaxed">Video didukung lampiran gambar promosi serta buku panduan PDF resmi yang dapat diunggah pengelola internal.</p>
                        </div>
                      </li>
                      <li className="flex gap-3">
                        <div className="h-10 w-10 shrink-0 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 font-extrabold">
                          3
                        </div>
                        <div>
                          <p className={`text-xs font-bold ${isDark ? "text-slate-200" : "text-slate-900"}`}>Integrasi Mentalitas Positif</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 font-sans leading-relaxed">Pengenalan Hymne Anthem FINORA diiringi melodi audio untuk menyelaraskan tekad tumbuh bersama.</p>
                        </div>
                      </li>
                    </ul>
                  </div>

                  <button
                    onClick={() => setActiveTab("webinar")}
                    className="w-full mt-6 bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center gap-2 text-xs font-bold rounded-xl transition-all active:scale-95 cursor-pointer shadow-sm"
                    style={{ minHeight: "48px" }} // Target 48px
                  >
                    <span>Mulai Belajar Sekarang</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.div>

                {/* Board 2: Latest Webinars list highlights */}
                <motion.div
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 }}
                  className={`rounded-3xl p-6 border shadow-xl flex flex-col justify-between ${
                    isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-150 shadow-sm"
                  }`}
                  style={{ minHeight: "360px" }}
                >
                  <div className="w-full flex flex-col">
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">Highlight Program</span>
                    <div className="flex items-center justify-between mt-1 mb-4">
                      <h2 className={`font-display font-extrabold text-lg sm:text-xl tracking-tight ${
                        isDark ? "text-white" : "text-slate-950"
                      }`}>
                        Rilis Webinar Terbaru
                      </h2>
                      <span className="text-xs text-amber-500 font-mono font-bold">Rekomendasi</span>
                    </div>

                    <div className="space-y-3">
                      {videos.slice(0, 3).map((video) => (
                        <div
                          key={video.id}
                          onClick={() => handleQuickPlay(video)}
                          className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer group active:scale-[0.98] ${
                            isDark
                              ? "bg-slate-950/50 hover:bg-slate-950 border-slate-850 hover:border-slate-800"
                              : "bg-slate-50 hover:bg-slate-100 border-slate-150 hover:border-slate-200 shadow-2xs"
                          }`}
                          style={{ minHeight: "72px" }}
                        >
                          <div className="relative shrink-0 w-16 aspect-video rounded-lg overflow-hidden bg-slate-800">
                            <img
                              src={`https://img.youtube.com/vi/${video.ytid}/mqdefault.jpg`}
                              alt={video.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/50 transition-colors">
                              <Play className="h-4 w-4 text-white" />
                            </div>
                          </div>
                          
                          <div className="min-w-0 flex-1">
                            <h4 className={`text-xs font-bold leading-snug line-clamp-1 group-hover:text-amber-500 transition-colors ${
                              isDark ? "text-slate-200" : "text-slate-850"
                            }`}>
                              {video.title}
                            </h4>
                            <p className="text-[9px] text-slate-500 font-bold font-mono uppercase mt-0.5 truncate">
                              {video.category}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`mt-4 pt-3.5 border-t text-[11px] inline-flex items-center gap-2 ${
                    isDark ? "border-slate-850 text-slate-500" : "border-slate-100 text-slate-450"
                  }`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                    <span>Lengkap dengan kuis evaluasi internal di grup komunitas Anda.</span>
                  </div>
                </motion.div>

              </div>
            </div>
          )}

          {/* TAB VIEW 2: VIDEOS PERPUSTAKAAN WEBINAR */}
          {activeTab === "webinar" && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <WebinarLibrary
                videos={videos}
                activeVideo={activeVideo}
                onSelectVideo={(v) => setActiveVideo(v)}
                isAdmin={session.role === "Admin"}
                theme={theme}
                categories={categories}
              />
            </motion.div>
          )}

          {/* TAB VIEW 3: HYMN ANTHEM MOTIVASI */}
          {activeTab === "anthem" && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <AnthemLyrics role={session.role} theme={theme} firebaseSync={firebaseSync} />
            </motion.div>
          )}

          {/* TAB VIEW 4: ADMIN CONTROL PANEL PANEL (ADMINS ONLY) */}
          {activeTab === "admin" && session.role === "Admin" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2.5 px-1.5">
                <Shield className="h-6 w-6 text-amber-500 animate-pulse" />
                <h3 className={`font-display font-black text-xl sm:text-2xl tracking-tight ${
                  isDark ? "text-white" : "text-slate-950"
                 }`}>
                  Kontrol Panel Administrasi FINORA
                </h3>
              </div>
              <AdminPanel
                videos={videos}
                onAddVideo={handleAddVideo}
                onUpdateVideo={handleUpdateVideo}
                onDeleteVideo={handleDeleteVideo}
                onResetFactorySeed={handleResetFactorySeed}
                theme={theme}
                categories={categories}
                onAddCategory={handleAddCategory}
                onUpdateCategory={handleUpdateCategory}
                onDeleteCategory={handleDeleteCategory}
                firebaseSync={firebaseSync}
                setFirebaseSync={setFirebaseSync}
                isFirebaseLoading={isFirebaseLoading}
                onSyncFirebase={syncWithFirebase}
              />
            </motion.div>
          )}
 
          {/* Corporate branding absolute Footer */}
          <footer className={`mt-20 py-10 text-center text-xs transition-all duration-350 ${
            isDark ? "border-t border-slate-850 bg-slate-905/20 text-slate-500" : "border-t border-slate-205 bg-white text-slate-605 shadow-2xs rounded-3xl p-6"
          }`}>
            <p className={`font-black font-display text-sm tracking-tight ${isDark ? "text-slate-300" : "text-slate-800"}`}>
              FINORA <span className="text-amber-500 font-light">EduHub</span>
            </p>
            <p className={`mt-1.5 text-[11px] leading-relaxed max-w-md mx-auto ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Tumbuh Bersama dalam Ekosistem Digital. Aman • Terpercaya • Bebas Distraksi Iklan YouTube
            </p>
            <div className="mt-4 flex flex-wrap justify-center items-center gap-2 text-[10px] font-mono">
              <span className={`px-2 py-0.5 rounded border ${isDark ? "bg-slate-950 border-slate-850 text-slate-400" : "bg-slate-50 border-slate-200 text-slate-600"}`}>
                Role: {session.role}
              </span>
              <span>•</span>
              <span className={`px-2 py-0.5 rounded border ${isDark ? "bg-slate-950 border-slate-850 text-slate-400" : "bg-slate-50 border-slate-200 text-slate-660"}`}>
                Sesi: Aktif
              </span>
              <span>•</span>
              <span className={`px-2 py-0.5 rounded border ${isDark ? "bg-slate-950 border-slate-850 text-slate-400" : "bg-slate-50 border-slate-200 text-slate-660"}`}>
                Penyimpanan: {firebaseSync ? "Google Cloud Firestore" : "Local Storage"}
              </span>
            </div>
          </footer>

        </div>
      </main>

    </div>
  );
}
