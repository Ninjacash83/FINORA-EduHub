import React, { useState } from "react";
import { Search, PlayCircle, Clock, Tag, Tv, Sparkles, Image, FileText, Download } from "lucide-react";
import { Video } from "../types";
import { VIDEO_CATEGORIES } from "../data";
import { motion, AnimatePresence } from "motion/react";

interface WebinarLibraryProps {
  videos: Video[];
  activeVideo: Video | null;
  onSelectVideo: (video: Video) => void;
  isAdmin: boolean;
  theme: "light" | "dark";
  categories: string[];
}

export default function WebinarLibrary({
  videos,
  activeVideo,
  onSelectVideo,
  isAdmin,
  theme,
  categories
}: WebinarLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState("Semua Kategori");
  const [searchQuery, setSearchQuery] = useState("");
  const isDark = theme === "dark";

  // Compute available categories with "Semua Kategori" prepended
  const allCategories = ["Semua Kategori", ...categories];

  const filteredVideos = videos.filter((video) => {
    const matchesCategory =
      selectedCategory === "Semua Kategori" || video.category === selectedCategory;
    const matchesSearch =
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div id="webinar-library" className="space-y-6">
      
      {/* Search and Filters Hub */}
      <div className={`rounded-3xl p-6 border shadow-xl space-y-5 transition-all duration-350 ${
        isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
      }`}>
        
        {/* Search header & input */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className={`font-display font-extrabold text-lg sm:text-xl flex items-center gap-2 ${
              isDark ? "text-white" : "text-slate-950"
            }`}>
              <Tv className="h-5 w-5 text-amber-500 animate-pulse" />
              Perpustakaan Webinar Edukasi
            </h3>
            <p className={`text-xs mt-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Temukan materi pelatihan resmi FINORA bebas gangguan iklan eksternal.
            </p>
          </div>
          
          <div className="relative rounded-xl shadow-xs w-full sm:max-w-xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-500" />
            </div>
            <input
              type="text"
              placeholder="Cari materi webinar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`block w-full pl-9 pr-4 py-2 text-xs rounded-lg transition-all font-sans focus:outline-none focus:border-amber-500/80 ${
                isDark 
                  ? "bg-slate-950 border-slate-800 text-slate-200 placeholder-slate-500 focus:bg-slate-950" 
                  : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 focus:bg-white"
              }`}
            />
          </div>
        </div>

        {/* Dynamic Category Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {allCategories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-3.5 py-1.5 font-semibold rounded-full whitespace-nowrap transition-all duration-150 active:scale-95 cursor-pointer border ${
                  isActive
                    ? "bg-amber-500 text-slate-950 border-amber-500 shadow-md shadow-amber-500/10"
                    : isDark
                    ? "bg-slate-950 text-slate-400 hover:text-slate-200 border-slate-850 hover:bg-slate-900/80"
                    : "bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-200/60 hover:bg-slate-200/50"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Player + List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left / Top: Active Player (7 Cols) */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col space-y-4">
          <div className={`rounded-3xl overflow-hidden shadow-2xl relative group aspect-video border transition-all duration-350 ${
            isDark ? "bg-slate-950 border-slate-800" : "bg-slate-100 border-slate-200"
          }`}>
            {activeVideo ? (
              <iframe
                id="active-video-player"
                title={activeVideo.title}
                src={`https://www.youtube.com/embed/${activeVideo.ytid}?autoplay=1&rel=0&modestbranding=1&controls=1`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              // Empty selection state
              <div className={`absolute inset-0 flex flex-col items-center justify-center p-6 text-center transition-all duration-350 ${
                isDark 
                  ? "text-slate-400 bg-gradient-to-b from-slate-900 to-slate-950" 
                  : "text-slate-600 bg-gradient-to-b from-slate-50 to-slate-100"
              }`}>
                <div className="relative mb-4">
                  <div className="absolute -inset-1 rounded-full bg-amber-500/20 blur-md opacity-75 animate-pulse" />
                  <div className="relative p-5 bg-amber-500/10 text-amber-500 rounded-2xl border border-amber-500/30">
                    <PlayCircle className="h-10 w-10 animate-pulse" />
                  </div>
                </div>
                <h4 className={`text-base font-bold font-display tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                  Silakan Pilih Materi Webinar
                </h4>
                <p className={`text-xs max-w-sm mt-1.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  Klik salah satu video edukasi pada daftar putar di sebelah kanan untuk memulai sesi belajar tertib mandiri.
                </p>
                
                {videos.length > 0 && (
                  <button
                    onClick={() => onSelectVideo(videos[0])}
                    className="mt-5 text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold py-2 px-5 rounded-xl shadow-lg shadow-amber-500/10 transition-all active:scale-95 cursor-pointer"
                  >
                    Putar Video Pertama
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Active video metadata card */}
          {activeVideo && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={activeVideo.id}
              className={`rounded-3xl p-6 shadow-xl border transition-all duration-350 ${
                isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/20">
                  <Tag className="h-3 w-3" />
                  {activeVideo.category}
                </span>
                
                <span className={`inline-flex items-center gap-1 text-[10px] tracking-wide font-medium px-2.5 py-1 rounded-md border font-mono ${
                  isDark ? "text-slate-350 bg-slate-950 border-slate-800" : "text-slate-650 bg-slate-50 border-slate-200"
                }`}>
                  <Clock className="h-3 w-3 text-amber-500" />
                  ID-Konten: #{activeVideo.id}
                </span>

                <span className={`text-[10px] font-mono font-medium ml-auto py-0.5 px-2 rounded border ${
                  isDark ? "text-amber-500 bg-slate-950 border-slate-800" : "text-amber-700 bg-slate-50 border-slate-200"
                }`}>
                  YT-ID: {activeVideo.ytid}
                </span>
              </div>

              <h2 className={`font-display font-extrabold text-lg md:text-xl leading-snug ${
                isDark ? "text-white" : "text-slate-950"
              }`}>
                {activeVideo.title}
              </h2>

              <p className={`text-xs mt-2.5 leading-relaxed ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                Anda menonton materi ini melalui portal eksklusif <strong className="text-amber-550">FINORA EduHub</strong>. 
                Fokus belajar terjamin karena video diisolasi sepenuhnya dari iklan perantara ataupun umpan rekomendasi eksternal.
              </p>

              {/* Materials Download Section */}
              {(activeVideo.imageUrl || activeVideo.documentUrl) ? (
                <div className={`mt-5 pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isDark ? "border-slate-800" : "border-slate-100"
                }`}>
                  <div>
                    <h5 className={`text-xs font-bold flex items-center gap-1.5 ${isDark ? "text-amber-400" : "text-amber-600"}`}>
                      <Download className="h-3.5 w-3.5 text-amber-500" />
                      Materi & Lampiran Pembelajaran:
                    </h5>
                    <p className={`text-[10.5px] mt-0.5 ${isDark ? "text-slate-500" : "text-slate-500"}`}>
                      Unduh aset pendukung webinar ini untuk referensi offline mandiri.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {activeVideo.imageUrl && (
                      <a
                        href={activeVideo.imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 py-1.5 px-3.5 rounded-lg transition-transform active:scale-95 cursor-pointer shadow-sm"
                      >
                        <Image className="h-3.5 w-3.5" />
                        Unduh Gambar
                      </a>
                    )}
                    {activeVideo.documentUrl && (
                      <a
                        href={activeVideo.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 text-[11px] font-bold py-1.5 px-3.5 rounded-lg transition-all active:scale-95 cursor-pointer border ${
                          isDark 
                            ? "bg-slate-950 text-slate-300 hover:bg-slate-850 border-slate-800" 
                            : "bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200"
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5 text-amber-500" />
                        Unduh Dokumen / PDF
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div className={`mt-4 pt-3 border-t text-[10px] flex items-center gap-1.5 ${
                  isDark ? "border-slate-800 text-slate-500" : "border-slate-100 text-slate-405"
                }`}>
                  <span>💡 Tips: Admin dapat melampirkan file dokumen/gambar ke webinar ini melalui panel di bawah.</span>
                </div>
              )}
            </motion.div>
          )}
        </div>

        {/* Right / Bottom: Playlist List (5 Cols) */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col space-y-4">
          <div className={`rounded-3xl p-5 shadow-xl flex flex-col h-full max-h-[580px] border transition-all duration-350 ${
            isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
          }`}>
            <div className={`border-b pb-3 mb-4 flex items-center justify-between ${
              isDark ? "border-slate-805" : "border-slate-100"
            }`}>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-50s"}`}>
                Daftar Putar ({filteredVideos.length})
              </span>
              <span className="text-[10px] font-mono text-amber-500 font-bold uppercase">
                {selectedCategory}
              </span>
            </div>

            {/* List scrollbox */}
            <div className="overflow-y-auto space-y-2 flex-1 pr-1 scrollbar-thin">
              <AnimatePresence mode="popLayout">
                {filteredVideos.length === 0 ? (
                  <div className="text-center py-12 px-4">
                    <p className={`text-xs font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      Materi tidak ditemukan.
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Coba filter kategori lain atau ganti draf pencarian Anda.
                    </p>
                  </div>
                ) : (
                  filteredVideos.map((video) => {
                    const isPlaying = activeVideo?.id === video.id;
                    return (
                      <motion.button
                        layout
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        key={video.id}
                        onClick={() => onSelectVideo(video)}
                        className={`w-full text-left p-3 rounded-2xl transition-all border flex items-start gap-3 cursor-pointer group ${
                          isPlaying
                            ? isDark
                              ? "bg-slate-950 border-amber-500/40 ring-1 ring-amber-500/30"
                              : "bg-amber-50/60 border-amber-500/40 ring-1 ring-amber-500/20"
                            : isDark
                            ? "bg-slate-950/40 hover:bg-slate-950 border-slate-850 hover:border-slate-800"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-150 hover:border-slate-200"
                        }`}
                      >
                        {/* Video Thumbnail Simulation */}
                        <div className={`relative shrink-0 w-24 aspect-video rounded-xl overflow-hidden flex items-center justify-center border ${
                          isDark ? "bg-slate-850 border-slate-800" : "bg-slate-200 border-slate-200"
                        }`}>
                          <img
                            src={`https://img.youtube.com/vi/${video.ytid}/mqdefault.jpg`}
                            alt="thumb"
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform"
                            onError={(e) => {
                              // Fallback if video thumbnail is unavailable on sandbox
                              e.currentTarget.style.display = "none";
                            }}
                          />
                          <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${isPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                            <PlayCircle className={`h-6 w-6 ${isPlaying ? "text-amber-500 animate-pulse" : "text-white"}`} />
                          </div>
                          
                          {/* Top Tag category strip inside thumbnail */}
                          <div className="absolute top-1 left-1 bg-black/70 text-[8px] text-white font-semibold py-0.5 px-1.5 rounded-sm backdrop-blur-xs uppercase tracking-wider">
                            {video.category.split(" ")[0]}
                          </div>
                        </div>

                        {/* Title and Badge Metadata Area */}
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-bold leading-snug line-clamp-2 transition-colors ${
                            isPlaying 
                              ? "text-amber-500 font-extrabold" 
                              : isDark 
                              ? "text-slate-300 group-hover:text-amber-500" 
                              : "text-slate-700 group-hover:text-amber-600"
                          }`}>
                            {video.title}
                          </p>

                          <div className="flex items-center gap-1.5 mt-1.5">
                            <span className={`text-[9px] font-bold border shadow-xs px-2 py-0.5 rounded-md uppercase tracking-wide ${
                              isDark ? "text-slate-400 bg-slate-900 border-slate-850" : "text-slate-500 bg-white border-slate-250"
                            }`}>
                              {video.category}
                            </span>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })
                )}
              </AnimatePresence>
            </div>

            {isAdmin && (
              <div className={`mt-3 pt-3 text-center border-t ${isDark ? "border-slate-850" : "border-slate-100"}`}>
                <span className="inline-flex items-center gap-1.5 text-[10px] text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full font-bold border border-amber-500/20">
                  <Sparkles className="h-3.5 w-3.5" />
                  Mode Admin Aktif - Anda bebas CRUD video di bawah!
                </span>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
