import { Video } from "./types";

export const DEFAULT_VIDEOS: Video[] = [
  {
    id: 1,
    title: "Dasar Keuangan Pribadi: Pengelolaan Arus Kas Utama",
    category: "Edukasi transaksi digital dan PPOB",
    ytid: "7sEIs8_gCeg",
    imageUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
    documentUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
  },
  {
    id: 2,
    title: "Optimalisasi Pendapatan Agen Finora di Era Digital",
    category: "Tutorial dan panduan penggunaan Aplikasi FINORA",
    ytid: "S7_3u78Jq0k",
    imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    documentUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
  },
  {
    id: 3,
    title: "Cara Efektif Promosi Layanan Digital Komunitas",
    category: "Pelatihan dan pengembangan komunitas",
    ytid: "73mQ6qH272s",
    imageUrl: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80",
    documentUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
  },
  {
    id: 4,
    title: "Keamanan Bertransaksi Finansial bagi Sobat Finora",
    category: "Edukasi transaksi digital dan PPOB",
    ytid: "d86i0v7e_f8"
  },
  {
    id: 5,
    title: "Mindset Sukses & Produktivitas di Ekosistem Edukasi",
    category: "Motivasi, mindset, dan pertumbuhan diri",
    ytid: "iS8D4uE-Gms"
  },
  {
    id: 6,
    title: "Pengenalan Ekosistem dan Layanan Terpadu Finora",
    category: "Informasi produk dan layanan FINORA",
    ytid: "7sEIs8_gCeg"
  },
  {
    id: 7,
    title: "Kisah Inspirasi Sukses Sobat Finora di Daerah",
    category: "Kisah inspiratif Sobat FINORA",
    ytid: "S7_3u78Jq0k"
  },
  {
    id: 8,
    title: "Update Program Promo Poin & Reward Terbaru FINORA",
    category: "Update program, promo, dan event terbaru",
    ytid: "73mQ6qH272s"
  },
  {
    id: 9,
    title: "Inovasi Kecerdasan Buatan untuk Transaksi Finansial Baru",
    category: "Inovasi teknologi untuk masa depan digital",
    ytid: "d86i0v7e_f8"
  }
];

export const VIDEO_CATEGORIES = [
  "Semua Kategori",
  "Tutorial dan panduan penggunaan Aplikasi FINORA",
  "Edukasi transaksi digital dan PPOB",
  "Informasi produk dan layanan FINORA",
  "Kisah inspiratif Sobat FINORA",
  "Pelatihan dan pengembangan komunitas",
  "Update program, promo, dan event terbaru",
  "Motivasi, mindset, dan pertumbuhan diri",
  "Inovasi teknologi untuk masa depan digital"
];

export interface AnthemSection {
  title: string;
  type: "Bait" | "Reff" | "Penutup";
  lines: string[];
}

export const FINORA_ANTHEM: AnthemSection[] = [
  {
    title: "Verse 1",
    type: "Bait",
    lines: [
      "Hari baru membuka jala",
      "Langkah kecil menjadi harapan",
      "Dunia berubah begitu cepat",
      "Kita memilih untuk melesat",
      "Dengan teknologi dan semangat",
      "Bersama melangkah penuh manfaat",
      "Membangun mimpi, membuka peluang",
      "Menjemput masa depan yang gemilang"
    ]
  },
  {
    title: "Pre-Chorus",
    type: "Bait",
    lines: [
      "Tak sendiri kita berjalan",
      "Ada tujuan yang kita perjuangkan",
      "Dalam kebersamaan tumbuh kekuatan",
      "Dalam kebaikan lahir keberkahan"
    ]
  },
  {
    title: "Chorus",
    type: "Reff",
    lines: [
      "Tumbuh bersama..",
      "Dalam ekosistem digital",
      "Menebar manfaat untuk semua",
      "Melangkah menuju masa depan",
      "Tumbuh bersama...",
      "Dengan semangat yang tak padam",
      "Menghubungkan harapan dan peluang",
      "Menjadi cahaya perubahan",
      "FINORA... Tumbuh Bersama..."
    ]
  },
  {
    title: "Verse 2",
    type: "Bait",
    lines: [
      "Setiap langkah adalah pembelajaran",
      "Setiap tantangan adalah kesempatan",
      "Membangun relasi penuh makna",
      "Menguatkan mimpi sesama manusia",
      "Bukan tentang siapa paling hebat",
      "Namun siapa yang memberi manfaat",
      "Karena hidup akan lebih berarti",
      "Saat bertumbuh dan berbagi"
    ]
  },
  {
    title: "Pre-Chorus",
    type: "Bait",
    lines: [
      "Tak sendiri kita berjalan",
      "Ada tujuan yang kita perjuangkan",
      "Dalam kebersamaan tumbuh kekuatan",
      "Dalam kebaikan lahir keberkahan"
    ]
  },
  {
    title: "Chorus",
    type: "Reff",
    lines: [
      "Tumbuh bersama..",
      "Dalam ekosistem digital",
      "Menebar manfaat untuk semua",
      "Melangkah menuju masa depan",
      "Tumbuh bersama...",
      "Dengan semangat yang tak padam",
      "Menghubungkan harapan dan peluang",
      "Menjadi cahaya perubahan",
      "FINORA... Tumbuh Bersama..."
    ]
  },
  {
    title: "Bridge",
    type: "Bait",
    lines: [
      "Hari ini adalah kesempatan",
      "Untuk menjadi lebih baik",
      "Untuk belajar dan bertumbuh",
      "Untuk memberi lebih banyak manfaat",
      "Saat teknologi berpadu nilai",
      "Saat komunitas berpadu hati",
      "Di sanalah masa depan dibangun",
      "Dengan semangat kolaborasi"
    ]
  },
  {
    title: "Final Chorus",
    type: "Reff",
    lines: [
      "Tumbuh bersama...",
      "Dalam ekosistem digital",
      "Menyatukan langkah dan harapan",
      "Untuk masa depan yang lebih baik",
      "Tumbuh bersama...",
      "Menebar manfaat sepanjang masa",
      "Karena masa depan diciptakan",
      "Oleh mereka yang berani melangkah"
    ]
  },
  {
    title: "Outro & Komitmen",
    type: "Penutup",
    lines: [
      "FINORA... FINORA... FINORA DIGITAL ECOSYSTEM",
      "Tumbuh Bersama dalam Ekosistem Digital",
      "Gunakan Aplikasinya • Bangun Komunitasnya",
      "Raih Peluangnya • Nikmati Pertumbuhannya"
    ]
  }
];
