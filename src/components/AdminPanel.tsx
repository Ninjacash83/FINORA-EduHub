import React, { useState, useEffect } from "react";
import { Plus, Trash2, Edit, ShieldAlert, Youtube, FileText, Check, AlertCircle, HelpCircle, RotateCcw, AlertTriangle, Image as ImageIcon, Link, Settings } from "lucide-react";
import { Video } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface AdminPanelProps {
  videos: Video[];
  onAddVideo: (title: string, category: string, ytid: string, imageUrl?: string, documentUrl?: string) => void;
  onUpdateVideo: (id: number, title: string, category: string, ytid: string, imageUrl?: string, documentUrl?: string) => void;
  onDeleteVideo: (id: number) => void;
  onResetFactorySeed: () => void;
  theme: "light" | "dark";
  categories: string[];
  onAddCategory: (category: string) => void;
  onUpdateCategory: (oldCat: string, newCat: string) => void;
  onDeleteCategory: (category: string) => void;
  firebaseSync: boolean;
  setFirebaseSync: (sync: boolean) => void;
  isFirebaseLoading: boolean;
  onSyncFirebase: () => Promise<void>;
}

export default function AdminPanel({
  videos,
  onAddVideo,
  onUpdateVideo,
  onDeleteVideo,
  onResetFactorySeed,
  theme,
  categories,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  firebaseSync,
  setFirebaseSync,
  isFirebaseLoading,
  onSyncFirebase
}: AdminPanelProps) {
  const isDark = theme === "dark";

  // Form states
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [ytInput, setYtInput] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [documentUrlInput, setDocumentUrlInput] = useState("");

  // Category management UI states
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [editingCategoryName, setEditingCategoryName] = useState<string | null>(null);
  const [editCategoryInputValue, setEditCategoryInputValue] = useState("");
  const [newCategoryInputValue, setNewCategoryInputValue] = useState("");
  const [categoryFeedback, setCategoryFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Auto-set default active category choice if none selected
  useEffect(() => {
    if (!newCategory && categories.length > 0) {
      setNewCategory(categories[0]);
    }
  }, [categories, newCategory]);

  // Editing state
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Parse Youtube video ID securely from raw link or direct entry
  const extractYoutubeId = (url: string): string => {
    const trimmed = url.trim();
    if (!trimmed) return "";
    
    if (trimmed.length === 11 && !trimmed.includes("/") && !trimmed.includes(".")) {
      return trimmed;
    }

    try {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = trimmed.match(regExp);
      if (match && match[2].length === 11) {
        return match[2];
      }
    } catch (e) {
      console.error("Youtube URL parsing error", e);
    }
    
    return "";
  };

  const detectedYtId = extractYoutubeId(ytInput);

  // If we enter edit mode, load the selected video data into the state
  const handleStartEdit = (vid: Video) => {
    setEditingVideo(vid);
    setNewTitle(vid.title);
    setYtInput(vid.ytid);
    setImageUrlInput(vid.imageUrl || "");
    setDocumentUrlInput(vid.documentUrl || "");
    
    // Check if category is from defaults or custom
    const isDefaultCategory = categories.includes(vid.category);
    if (isDefaultCategory) {
      setNewCategory(vid.category);
      setIsCustomCategory(false);
    } else {
      setCustomCategory(vid.category);
      setIsCustomCategory(true);
    }

    setFeedback({
      type: "success",
      msg: `Pemberitahuan: Memuat data webinar #${vid.id} siap untuk diedit.`
    });
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleCancelEdit = () => {
    setEditingVideo(null);
    setNewTitle("");
    setYtInput("");
    setImageUrlInput("");
    setDocumentUrlInput("");
    setIsCustomCategory(false);
    setFeedback(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newTitle.trim()) {
      setFeedback({ type: "error", msg: "Judul webinar wajib diisi!" });
      return;
    }

    const finalCategory = isCustomCategory ? customCategory.trim() : newCategory;
    if (!finalCategory) {
      setFeedback({ type: "error", msg: "Kategori wajib dipilih atau ditentukan!" });
      return;
    }

    if (!detectedYtId) {
      setFeedback({
        type: "error",
        msg: "Gagal mengurai YouTube Video! Tulis URL lengkap atau 11 karakter kode unik YouTube."
      });
      return;
    }

    const finalImg = imageUrlInput.trim() || undefined;
    const finalDoc = documentUrlInput.trim() || undefined;

    if (editingVideo) {
      // Execute Update CRUD operation
      onUpdateVideo(editingVideo.id, newTitle.trim(), finalCategory, detectedYtId, finalImg, finalDoc);
      setFeedback({
        type: "success",
        msg: `Sukses Memperbarui: Materi "${newTitle.slice(0, 30)}..." berhasil diperbarui!`
      });
      setEditingVideo(null);
    } else {
      // Execute Create CRUD operation
      onAddVideo(newTitle.trim(), finalCategory, detectedYtId, finalImg, finalDoc);
      setFeedback({
        type: "success",
        msg: `Sukses Menambahkan: Webinar "${newTitle.slice(0, 30)}..." berhasil dirilis!`
      });
    }

    // Reset fields
    setNewTitle("");
    setYtInput("");
    setImageUrlInput("");
    setDocumentUrlInput("");
    setCustomCategory("");
    setIsCustomCategory(false);

    setTimeout(() => {
      setFeedback(null);
    }, 4050);
  };

  return (
    <div id="admin-panel" className="space-y-6">
      
      {/* Alert Header Box to denote RBAC role safety */}
      <div className={`rounded-3xl p-5 flex flex-col sm:flex-row items-col sm:items-center gap-4 shadow-xl border transition-all duration-350 ${
        isDark 
          ? "bg-amber-500/10 border-amber-500/20 text-slate-300" 
          : "bg-amber-500/5 border-amber-500/10 text-slate-700"
      }`}>
        <div className="p-3 bg-amber-500/25 text-amber-500 rounded-2xl shrink-0">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h4 className={`font-display font-extrabold text-base ${isDark ? "text-amber-400" : "text-amber-900"}`}>
            Panel Kontrol Administrator Aktif
          </h4>
          <p className={`text-xs mt-1 leading-relaxed ${isDark ? "text-slate-300" : "text-slate-650"}`}>
            Selamat datang di area administrasi internal FINORA EduHub. Anda memiliki hak akses penuh untuk melakukan operasi **Create, Read, Update, dan Delete (Full CRUD)** video pembelajaran serta mengedit materi download lokal.
          </p>
        </div>
        <button
          onClick={() => {
            if (confirm("Apakah Anda yakin ingin mengembalikan seluruh daftar webinar ke setelan bawaan pabrik (Factory Reset)? Data tambahan Anda mungkin terhapus.")) {
              onResetFactorySeed();
              setFeedback({ type: "success", msg: "Berhasil memulihkan draf webinar bawaan FINORA." });
            }
          }}
          className="flex items-center gap-1.5 text-[11px] font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 px-4 py-2.5 rounded-xl transition-all active:scale-95 cursor-pointer shrink-0 shadow-xs"
        >
          <RotateCcw className="h-3.5 w-3.5 stroke-[2.5]" />
          Atur Ulang Bawaan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column Stack (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Form to Create/Edit Video */}
          <div className={`rounded-3xl p-6 shadow-xl relative border transition-all duration-350 ${
            isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
          }`}>
            <div className={`border-b pb-4 mb-5 ${isDark ? "border-slate-805" : "border-slate-100"}`}>
            <h4 className={`font-display font-extrabold text-base flex items-center gap-2 ${
              isDark ? "text-white" : "text-slate-950"
            }`}>
              {editingVideo ? (
                <>
                  <Edit className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                  Edit Webinar #{editingVideo.id}
                </>
              ) : (
                <>
                  <Plus className="h-4.5 w-4.5 text-amber-500" />
                  Tambah Webinar Baru
                </>
              )}
            </h4>
            <p className={`text-xs mt-0.5 ${isDark ? "text-slate-500" : "text-slate-400"}`}>
              {editingVideo ? "Ubah properti, judul, gambar, ataupun file PDF materi terpilih." : "Masukkan informasi lengkap untuk merilis konten edukasi baru."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Title */}
            <div>
              <label className={`block text-[10px] font-bold uppercase tracking-widest mb-2 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Judul Materi Pelatihan
              </label>
              <input
                type="text"
                placeholder="Contoh: Strategi Sukses Pemasaran Agen PPOB"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className={`block w-full px-3.5 py-2.5 text-xs rounded-xl focus:outline-none focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500 transition-all font-medium ${
                  isDark
                    ? "bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-650"
                    : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400"
                }`}
                required
              />
            </div>

            {/* Category selection */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className={`block text-[10px] font-bold uppercase tracking-widest ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  Kategori Materi
                </label>
                <button
                  type="button"
                  onClick={() => setIsCustomCategory(!isCustomCategory)}
                  className="text-[10px] text-amber-500 font-bold hover:text-amber-400 hover:underline cursor-pointer font-sans"
                >
                  {isCustomCategory ? "Pilih dari Daftar" : "+ Buat Baru"}
                </button>
              </div>

              {isCustomCategory ? (
                <input
                  type="text"
                  placeholder="Ketik nama kategori baru..."
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className={`block w-full px-3.5 py-2.5 text-xs rounded-xl focus:outline-none focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500 transition-all font-sans ${
                    isDark
                      ? "bg-slate-950 border-slate-800 text-slate-200 placeholder-slate-650"
                      : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400"
                  }`}
                  required
                />
              ) : (
                <div id="category-pilihan-grid" className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1">
                  {categories.map((cat) => {
                    const isSelected = newCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setNewCategory(cat)}
                        className={`text-left text-[11px] font-bold px-3.5 rounded-xl border flex items-center justify-between transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                          isSelected
                            ? "bg-amber-500 text-slate-950 border-amber-500 shadow-lg shadow-amber-500/10 font-black"
                            : isDark
                            ? "bg-slate-950 text-slate-400 hover:text-slate-250 border-slate-800 hover:bg-slate-900/60"
                            : "bg-slate-50 text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-100/50"
                        }`}
                        style={{ minHeight: "48px" }} // Target 48px touch target area
                      >
                        <span className="leading-normal pr-2">{cat}</span>
                        {isSelected && (
                          <span className="h-4.5 w-4.5 shrink-0 rounded-full bg-slate-950 flex items-center justify-center text-amber-500 shadow-sm">
                            <Check className="h-2.5 w-2.5 stroke-[3.5]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Youtube URL or Video ID */}
            <div>
              <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Tautan / Kode Video YouTube
              </label>
              <div className="relative rounded-lg shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Youtube className="h-4 w-4 text-red-500" />
                </div>
                <input
                  type="text"
                  placeholder="Paste URL lengkap: https://youtu.be/..."
                  value={ytInput}
                  onChange={(e) => setYtInput(e.target.value)}
                  className={`block w-full pl-10 pr-4 py-2.5 text-xs rounded-xl focus:outline-none focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500 transition-all font-mono ${
                    isDark
                      ? "bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-605"
                      : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400"
                  }`}
                  required
                />
              </div>

              {/* Live parser validator */}
              <div className="mt-1.5 text-xs">
                {detectedYtId ? (
                  <div className="flex items-center gap-1.5 text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg font-bold text-[10px]">
                    <Check className="h-3 w-3 text-emerald-500" />
                    <span>ID Terdeteksi: <strong>{detectedYtId}</strong></span>
                  </div>
                ) : ytInput ? (
                  <div className="flex items-center gap-1.5 text-red-500 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-lg text-[10px]">
                    <AlertTriangle className="h-3 w-3 shrink-0 text-red-500" />
                    <span>Format tautan salah! Masukkan URL YouTube atau ID 11-digit.</span>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Attachment 1: Image URL */}
            <div>
              <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Tautan File Gambar / Ilustrasi Materi (Opsional)
              </label>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <ImageIcon className="h-4 w-4 text-amber-500" />
                </div>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className={`block w-full pl-10 pr-4 py-2.5 text-xs rounded-xl focus:outline-none focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500 transition-all ${
                    isDark
                      ? "bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-650"
                      : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400"
                  }`}
                />
              </div>
            </div>

            {/* Attachment 2: Document / PDF URL */}
            <div>
              <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1.5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Tautan File Dokumen / Buku Panduan PDF (Opsional)
              </label>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <FileText className="h-4 w-4 text-amber-500" />
                </div>
                <input
                  type="url"
                  placeholder="https://situs.com/buku_panduan.pdf"
                  value={documentUrlInput}
                  onChange={(e) => setDocumentUrlInput(e.target.value)}
                  className={`block w-full pl-10 pr-4 py-2.5 text-xs rounded-xl focus:outline-none focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500 transition-all ${
                    isDark
                      ? "bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-650"
                      : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400"
                  }`}
                />
              </div>
            </div>

            {/* Form feedback message banner */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`p-3 rounded-xl text-xs font-semibold flex items-start gap-2 ${
                    feedback.type === "success"
                      ? "bg-emerald-550/10 border border-emerald-500/20 text-emerald-600 font-bold"
                      : "bg-red-500/10 border border-red-500/20 text-red-500"
                  }`}
                >
                  {feedback.type === "success" ? (
                    <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                  )}
                  <span>{feedback.msg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submitting Actions button group */}
            <div className="flex gap-2 pt-2">
              {editingVideo && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className={`w-1/3 py-2.5 px-3 rounded-xl text-xs font-extrabold border transition-all active:scale-95 cursor-pointer ${
                    isDark 
                      ? "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850" 
                      : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Batal Edit
                </button>
              )}
              <button
                type="submit"
                className={`flex-1 py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-extrabold tracking-wider uppercase transition-all shadow-md active:scale-95 cursor-pointer`}
              >
                {editingVideo ? "Simpan Edit Webinar" : "Rilis & Hubungkan Webinar"}
              </button>
            </div>
          </form>
        </div>

        {/* Category List CRUD Manager */}
        <div className={`rounded-3xl p-6 shadow-xl border transition-all duration-350 ${
          isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div className={`border-b pb-4 mb-4 flex items-center justify-between ${isDark ? "border-slate-805" : "border-slate-100"}`}>
            <div>
              <h4 className={`font-display font-extrabold text-sm flex items-center gap-2 ${
                isDark ? "text-white" : "text-slate-950"
              }`}>
                <Settings className="h-4 w-4 text-amber-500 animate-spin-slow" />
                Kelola Kategori Pembelajaran
              </h4>
              <p className={`text-[10px] mt-0.5 ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                Ubah nama kategori atau hapus dari database.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCategoryManager(!showCategoryManager)}
              className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border cursor-pointer active:scale-95 transition-all ${
                showCategoryManager
                  ? "bg-amber-500 text-slate-950 border-amber-500 font-extrabold"
                  : isDark ? "bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300" : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-750"
              }`}
            >
              {showCategoryManager ? "Sembunyikan" : "Buka Menu"}
            </button>
          </div>

          {showCategoryManager && (
            <div className="space-y-4">
              {/* Form to Add Category */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = newCategoryInputValue.trim();
                  if (!trimmed) return;
                  if (categories.some(cat => cat.toLowerCase() === trimmed.toLowerCase())) {
                    setCategoryFeedback({ type: "error", msg: "Kategori sudah ada di database!" });
                    setTimeout(() => setCategoryFeedback(null), 3000);
                    return;
                  }
                  onAddCategory(trimmed);
                  setNewCategoryInputValue("");
                  setCategoryFeedback({ type: "success", msg: `Berhasil menambahkan kategori "${trimmed}"` });
                  setTimeout(() => setCategoryFeedback(null), 3500);
                }}
                className="space-y-1.5"
              >
                <label className={`block text-[9px] font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  + Tambah Kategori Baru
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Contoh: Bisnis dan Keuangan Digital"
                    value={newCategoryInputValue}
                    onChange={(e) => setNewCategoryInputValue(e.target.value)}
                    className={`flex-1 px-3 py-2 text-xs rounded-xl focus:outline-none focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500 transition-all font-medium ${
                      isDark
                        ? "bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-650"
                        : "bg-slate-50 border-slate-200 text-slate-850 placeholder-slate-400"
                    }`}
                    required
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer"
                  >
                    Tambah
                  </button>
                </div>
              </form>

              {/* Feedback Banner */}
              {categoryFeedback && (
                <div className={`p-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  categoryFeedback.type === "success"
                    ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500"
                    : "bg-red-500/10 border border-red-500/20 text-red-500"
                }`}>
                  {categoryFeedback.type === "success" ? (
                    <Check className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{categoryFeedback.msg}</span>
                </div>
              )}

              {/* Categories List */}
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1.5 scrollbar-thin">
                <label className={`block text-[9px] font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  Daftar Kategori Aktif
                </label>
                {categories.map((cat) => {
                  const isEditing = editingCategoryName === cat;
                  return (
                    <div
                      key={cat}
                      className={`p-2.5 rounded-xl border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 transition-all group ${
                        isDark ? "bg-slate-950/40 border-slate-850/60" : "bg-slate-55/60 border-slate-100 shadow-2xs"
                      }`}
                    >
                      {isEditing ? (
                        <div className="flex-1 flex gap-1.5 items-center w-full">
                          <input
                            type="text"
                            value={editCategoryInputValue}
                            onChange={(e) => setEditCategoryInputValue(e.target.value)}
                            className={`flex-1 px-2.5 py-1.5 text-xs rounded-lg focus:outline-none focus:border-amber-500 transition-all font-medium ${
                              isDark
                                ? "bg-slate-900 border-slate-805 text-slate-101"
                                : "bg-white border-slate-200 text-slate-901"
                            }`}
                            style={{ minHeight: "36px" }}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const trimmed = editCategoryInputValue.trim();
                              if (!trimmed) return;
                              if (trimmed === cat) {
                                setEditingCategoryName(null);
                                return;
                              }
                              if (categories.some(c => c.toLowerCase() === trimmed.toLowerCase() && c !== cat)) {
                                setCategoryFeedback({ type: "error", msg: "Nama kategori sudah terpakai!" });
                                setTimeout(() => setCategoryFeedback(null), 3000);
                                return;
                              }
                              onUpdateCategory(cat, trimmed);
                              setEditingCategoryName(null);
                              setCategoryFeedback({ type: "success", msg: `Berhasil mengubah nama kategori ke "${trimmed}"` });
                              setTimeout(() => setCategoryFeedback(null), 3500);
                            }}
                            className="px-2.5 py-1.5 bg-emerald-555 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg text-[10px] active:scale-95 cursor-pointer bg-amber-500 decoration-none"
                          >
                            Simpan
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCategoryName(null)}
                            className={`px-2.5 py-1.5 rounded-lg text-[10px] active:scale-95 cursor-pointer font-bold border ${
                              isDark ? "border-slate-800 text-slate-400 hover:bg-slate-900" : "border-slate-200 text-slate-650 hover:bg-slate-100"
                            }`}
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className={`text-[11px] font-bold truncate leading-relaxed max-w-[180px] ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                            {cat}
                          </span>
                          <div className="flex items-center gap-1 shrink-0 self-end">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryName(cat);
                                setEditCategoryInputValue(cat);
                              }}
                              className={`p-2 rounded-lg transition-all cursor-pointer border ${
                                isDark
                                  ? "text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 border-slate-850/60"
                                  : "text-slate-605 hover:text-amber-600 hover:bg-amber-50 border-slate-200"
                              }`}
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (categories.length <= 1) {
                                  setCategoryFeedback({ type: "error", msg: "Gagal: Minimal harus menyisakan 1 kategori!" });
                                  setTimeout(() => setCategoryFeedback(null), 3000);
                                  return;
                                }
                                if (confirm(`Apakah Anda yakin ingin menghapus kategori "${cat}"?\nSemua video yang memakai kategori ini akan otomatis dialihkan ke kategori: "${categories.filter(c => c !== cat)[0]}".`)) {
                                  onDeleteCategory(cat);
                                  setCategoryFeedback({ type: "success", msg: "Kategori berhasil dihapus & dipindahkan!" });
                                  setTimeout(() => setCategoryFeedback(null), 3500);
                                }
                              }}
                              className={`p-2 rounded-lg transition-all cursor-pointer border ${
                                isDark
                                  ? "text-slate-450 hover:text-rose-500 hover:bg-rose-500/10 border-slate-855"
                                  : "text-slate-550 hover:text-rose-650 hover:bg-rose-50 border-slate-200"
                              }`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Firebase Storage & Archive Backup Panel */}
        <div className={`rounded-3xl p-6 shadow-xl border transition-all duration-350 ${
          isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="flex h-2 w-2 relative">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${firebaseSync ? "bg-emerald-400" : "bg-amber-400"}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${firebaseSync ? "bg-emerald-500" : "bg-amber-500"}`}></span>
              </span>
              <h4 className={`font-display font-extrabold text-sm flex items-center gap-2 ${
                isDark ? "text-white" : "text-slate-950"
              }`}>
                Penyimpanan Database Google Firebase
              </h4>
            </div>
            <p className={`text-[11px] leading-relaxed mb-4 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Aktifkan sinkronisasi otomatis agar seluruh file belajar, webinar, dan kategori terkompilasi langsung ke dalam <strong>Google Cloud Firestore Archive</strong> secara aman.
            </p>

            <div className={`p-4 rounded-2xl mb-4 border flex items-center justify-between transition-all ${
              firebaseSync
                ? isDark ? "bg-emerald-950/20 border-emerald-500/20" : "bg-emerald-50 border-emerald-100"
                : isDark ? "bg-slate-950/40 border-slate-850" : "bg-slate-50 border-slate-100"
            }`}>
              <div className="flex flex-col pr-3">
                <span className={`text-xs font-bold ${isDark ? "text-slate-200" : "text-slate-850"}`}>
                  Sinkronisasi Awan Finora
                </span>
                <span className="text-[10px] text-slate-405 mt-0.5">
                  {firebaseSync ? "Aktif (Google Firestore Terkoneksi)" : "Nonaktif (Penyimpanan Lokal Aktif)"}
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={firebaseSync}
                  onChange={(e) => {
                    const isChecked = e.target.checked;
                    localStorage.setItem("finora_firebase_sync", isChecked ? "true" : "false");
                    setFirebaseSync(isChecked);
                  }}
                  className="sr-only peer"
                />
                <div className={`w-11 h-6 rounded-full transition-all peer-focus:outline-hidden after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${
                  isDark
                    ? "bg-slate-800 peer-checked:bg-emerald-500 peer-checked:after:translate-x-full"
                    : "bg-slate-200 peer-checked:bg-emerald-500 peer-checked:after:translate-x-full"
                }`}></div>
              </label>
            </div>

            {firebaseSync && (
              <div className="space-y-3">
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    disabled={isFirebaseLoading}
                    onClick={() => {
                      onSyncFirebase();
                    }}
                    className={`flex-1 py-2 px-3 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 border ${
                      isFirebaseLoading
                        ? "bg-slate-100 border-slate-200 text-slate-400"
                        : isDark
                          ? "bg-slate-950 hover:bg-slate-850 border-slate-800 text-slate-200"
                          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    {isFirebaseLoading ? "Menyinkronkan..." : "Singkronkan Data Sekarang"}
                  </button>
                </div>

                <div className={`p-3 rounded-xl border flex items-start gap-2 ${
                  isDark ? "bg-slate-950/30 border-slate-850" : "bg-amber-50/40 border-amber-100"
                }`}>
                  <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] leading-relaxed text-slate-400">
                    Sistem akan mengarsip seluruh modifikasi webinar langsung ke cloud database. Anggota yang masuk menggunakan akun Google (Gmail) yang sama akan mendapati data yang serupa secara realtime.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Existing List view & Operations actions table (7 Cols) */}
        <div className={`lg:col-span-7 rounded-3xl overflow-hidden shadow-xl border transition-all duration-350 ${
          isDark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div className={`p-5 border-b flex items-center justify-between ${isDark ? "border-slate-805" : "border-slate-100"}`}>
            <div>
              <h4 className={`font-display font-extrabold text-base flex items-center gap-2 ${
                isDark ? "text-white" : "text-slate-950"
              }`}>
                <FileText className="h-4 w-4 text-amber-500" />
                Manajemen Basis Data
              </h4>
              <p className={`text-xs mt-0.5 ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                Total materi terunggah: {videos.length} buah webinar.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b ${isDark ? "bg-slate-950/40 border-slate-805" : "bg-slate-50 border-slate-150"}`}>
                  <th className="py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Materi</th>
                  <th className="py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Kategori</th>
                  <th className="py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono text-center">Lampiran</th>
                  <th className="py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? "divide-slate-805" : "divide-slate-100"}`}>
                {videos.map((vid) => (
                  <tr key={vid.id} id={`admin-row-${vid.id}`} className={`transition-colors ${isDark ? "hover:bg-slate-950/40" : "hover:bg-slate-50"}`}>
                    
                    {/* Item title with ID indicator */}
                    <td className="py-3.5 px-4">
                      <div className={`font-bold text-xs ${isDark ? "text-slate-200" : "text-slate-800"}`}>{vid.title}</div>
                      <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-400">
                        <span className="font-semibold text-amber-500">ID: #{vid.id}</span>
                        <span>•</span>
                        <span className="font-mono text-[9px]">{vid.ytid}</span>
                      </div>
                    </td>

                    {/* Category column */}
                    <td className="py-3.5 px-4">
                      <span className="text-[9.5px] font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20 uppercase tracking-wide">
                        {vid.category}
                      </span>
                    </td>

                    {/* Attachments indicators column */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5 justify-center">
                        {vid.imageUrl && (
                          <span title="Lampiran Gambar ada" className="w-2 h-2 rounded-full bg-emerald-500" />
                        )}
                        {vid.documentUrl && (
                          <span title="Lampiran Buku Panduan/PDF ada" className="w-2 h-2 rounded-full bg-blue-500" />
                        )}
                        {!vid.imageUrl && !vid.documentUrl && (
                          <span className="text-[10px] text-slate-400 font-mono">-</span>
                        )}
                      </div>
                    </td>

                    {/* Action buttons (Edit & Delete) */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex gap-1.5">
                        
                        {/* Edit button */}
                        <button
                          onClick={() => handleStartEdit(vid)}
                          title="Edit properti webinar"
                          className={`p-2 rounded-xl transition-all duration-150 active:scale-90 inline-flex items-center justify-center cursor-pointer border ${
                            isDark 
                              ? "text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 border-transparent hover:border-amber-500/10" 
                              : "text-slate-500 hover:text-amber-700 hover:bg-amber-500/5 col border-transparent hover:border-amber-500/5"
                          }`}
                        >
                          <Edit className="h-4 w-4" />
                        </button>

                        {/* Delete button */}
                        <button
                          onClick={() => {
                            if (confirm(`Apakah Anda yakin ingin menghapus materi: "${vid.title}" dari database? Tindakan ini tidak dapat dibatalkan.`)) {
                              onDeleteVideo(vid.id);
                              if (editingVideo?.id === vid.id) {
                                handleCancelEdit();
                              }
                            }
                          }}
                          id={`delete-btn-${vid.id}`}
                          title="Hapus video materi"
                          className="p-2 text-slate-450 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all duration-150 active:scale-90 inline-flex items-center justify-center cursor-pointer border border-transparent hover:border-red-500/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}

                {videos.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-12 px-4">
                      <AlertCircle className="h-8 w-8 text-slate-700 mx-auto mb-2" />
                      <p className="text-xs text-slate-400 font-medium font-display">Database webinar kosong!</p>
                      <p className="text-[10px] text-slate-500 mt-1">Gunakan form di sebelah kiri untuk mengunggah materi pertama Anda.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
