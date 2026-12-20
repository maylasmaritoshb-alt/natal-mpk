/* ===== Natal MPK — Data Terpusat =====
   Semua halaman membaca data dari file ini. Ubah nilai di sini untuk menyesuaikan konten. */

const A = "Assets/WhatsApp Image 2026-12-19 at ";
const foto = (kode) => encodeURI(A + kode + ".jpeg");

const SITE = {
  nama: "Natal MPK",
  slogan: "Bersama Menyambut Sukacita Natal",
  lokasi: "Aula Mini Kampus IAKN Tarutung, Sumatera Utara",
  tanggalAcara: "18 Desember 2026",
  repoUrl: "https://github.com/[username]/natal-mpk-main"
};

const KATEGORI = ["Acara", "Hiburan", "Dekorasi", "Konsumsi", "Dokumentasi"];

const KATALOG = [
  {
    id: 1,
    nama: "Ibadah Natal MPK",
    kategori: "Acara",
    ringkasan: "Ibadah inti perayaan Natal yang diikuti seluruh anggota dan pengurus MPK.",
    deskripsi: "Ibadah Natal MPK adalah puncak dari seluruh rangkaian perayaan. Acara dimulai dengan doa pembuka, pembacaan firman tentang kelahiran Yesus Kristus, renungan singkat, dan ditutup dengan doa bersama. Seksi acara memastikan urutan ibadah berjalan tertib, khusyuk, dan tepat waktu.",
    penanggungJawab: "Seksi Acara",
    waktu: "18 Desember 2026, 16:47 WIB",
    lokasi: "Aula Mini Kampus IAKN Tarutung",
    kebutuhan: ["Tata suara dan mikrofon", "Tata letak kursi", "Liturgi tercetak", "Petugas pembaca firman"],
    foto: foto("21.41.39"),
    unggulan: true
  },
  {
    id: 2,
    nama: "Paduan Suara Natal",
    kategori: "Hiburan",
    ringkasan: "Persembahan lagu-lagu Natal oleh anggota MPK dan panitia.",
    deskripsi: "Paduan suara membawakan lagu-lagu Natal pilihan yang sudah dilatih beberapa minggu sebelum acara. Latihan dilakukan setelah jam sekolah dengan pendampingan koordinator seksi musik agar harmoni suara terjaga.",
    penanggungJawab: "Seksi Musik",
    waktu: "18 Desember 2026, 07:45 WIB",
    lokasi: "Panggung Aula",
    kebutuhan: ["Teks lagu", "Alat musik pengiring", "Jadwal latihan", "Seragam paduan suara"],
    foto: foto("21.41.40"),
    unggulan: true
  },
  {
    id: 3,
    nama: "Drama Kelahiran Yesus",
    kategori: "Hiburan",
    ringkasan: "Pementasan drama singkat tentang kisah kelahiran Yesus di Betlehem.",
    deskripsi: "Drama ini menceritakan perjalanan Maria dan Yusuf ke Betlehem hingga kedatangan para gembala dan orang Majus. Pemain berasal dari anggota MPK, lengkap dengan kostum sederhana dan latar panggung buatan panitia.",
    penanggungJawab: "Seksi Acara dan Kreatif",
    waktu: "18 Desember 2026, 08.30 WIB",
    lokasi: "Panggung Aula",
    kebutuhan: ["Naskah drama", "Kostum pemain", "Properti panggung", "Latihan gabungan"],
    foto: foto("21.41.41"),
    unggulan: true
  },
  {
    id: 4,
    nama: "Dekorasi Pohon Natal",
    kategori: "Dekorasi",
    ringkasan: "Pohon Natal dan hiasan lampu sebagai pusat suasana perayaan.",
    deskripsi: "Seksi dekorasi menyiapkan pohon Natal lengkap dengan bola hias, pita, dan lampu. Pemasangan dilakukan sehari sebelum acara supaya ruangan sudah hangat dan meriah ketika peserta datang.",
    penanggungJawab: "Seksi Dekorasi",
    waktu: "17 Desember 2026, 12:00 WIB",
    lokasi: "Sudut Depan Aula",
    kebutuhan: ["Pohon Natal", "Lampu hias", "Pita dan ornamen", "Tangga dan perekat"],
    foto: foto("21.41.42"),
    unggulan: false
  },
  {
    id: 5,
    nama: "Dekorasi Panggung dan Aula",
    kategori: "Dekorasi",
    ringkasan: "Tata panggung, backdrop, dan hiasan dinding bertema merah dan emas.",
    deskripsi: "Panggung dan dinding aula dihias dengan backdrop bertema Natal, balon, serta ornamen berwarna merah dan emas. Konsep warna dibuat seragam supaya foto dokumentasi terlihat rapi dan harmonis.",
    penanggungJawab: "Seksi Dekorasi",
    waktu: "17 Desember 2026, 12.30 WIB",
    lokasi: "Aula mini",
    kebutuhan: ["Backdrop panggung", "Balon dan pita", "Kain penutup meja", "Tim pemasang"],
    foto: foto("21.41.43"),
    unggulan: false
  },
  {
    id: 6,
    nama: "Konsumsi dan Perjamuan",
    kategori: "Konsumsi",
    ringkasan: "Penyediaan makanan dan minuman untuk peserta dan panitia.",
    deskripsi: "Seksi konsumsi mengatur penyediaan kue, makanan ringan, dan minuman untuk seluruh peserta. Pembagian dilakukan bergiliran agar antrean tertib, dan sisa makanan dibagikan kepada petugas kebersihan.",
    penanggungJawab: "Seksi Konsumsi",
    waktu: "18 Desember 2026, 09:45 WIB",
    lokasi: "Area Perjamuan di aula",
    kebutuhan: ["Makanan dan kue", "Air minum", "Piring dan gelas", "Petugas pembagi"],
    foto: foto("21.41.44"),
    unggulan: false
  },
  {
    id: 7,
    nama: "Salam-Salaman",
    kategori: "Acara",
    ringkasan: "Kegiatan saling memberi kado sederhana antaranggota MPK.",
    deskripsi: "Setiap anggota membawa satu kado sederhana yang dibungkus rapi dan diundi untuk ditukar. Kegiatan ini mempererat kebersamaan dan mengajarkan arti berbagi di hari Natal.",
    penanggungJawab: "Seksi Acara",
    waktu: "18 Desember 2026, 10:00 WIB",
    lokasi: "Aula mini",
    kebutuhan: ["Kado terbungkus", "Kertas undian", "Meja pengumpulan", "Pemandu acara"],
    foto: foto("21.41.45"),
    unggulan: false
  },
  {
    id: 8,
    nama: "Hiburan",
    kategori: "Hiburan(tari-tarian,lucky draw,dll",
    ringkasan: "Permainan kelompok yang seru dan ringan untuk seluruh peserta.",
    deskripsi: "Panitia menyiapkan beberapa permainan kelompok bertema Natal, seperti tebak lagu dan estafet hiasan. Hadiah berupa bingkisan kecil diberikan kepada kelompok yang paling kompak.",
    penanggungJawab: "Seksi Kreatif",
    waktu: "18 Desember 2026, 09:50 WIB",
    lokasi: "Aula mini",
    kebutuhan: ["Daftar permainan", "Hadiah bingkisan", "Peluit dan papan skor", "Juri"],
    foto: foto("21.41.46"),
    unggulan: false
  },
  {
    id: 9,
    nama: "Dokumentasi dan Publikasi",
    kategori: "Dokumentasi",
    ringkasan: "Pengambilan foto dan video untuk arsip serta publikasi MPK.",
    deskripsi: "kami mendokumentasi mengabadikan setiap rangkaian acara, mulai dari persiapan hingga penutupan. Hasilnya dipilih, dikompres, dan dipublikasikan sebagai arsip kegiatan MPK.",
    penanggungJawab: "may lasmarito sihombing",
    waktu: "18 sampai 19 Desember 2026",
    lokasi: "Seluruh Area Acara di aula mini",
    kebutuhan: ["Kamera atau ponsel", "Penyimpanan foto", "Jadwal liputan", "Editor"],
    foto: foto("21.41.47"),
    unggulan: false
  }
];

const FOTOGRAFER = ["seksi dokumentasi"];
const LOKASI_GALERI = "Aula mini kampus";
const TANGGAL_GALERI = "18 Desember 2026";

const GALERI = [
  { id: 1, src: foto("21.41.48"), alt: "Anggota MPK berkumpul di aula sebelum ibadah Natal dimulai", judul: "Persiapan ibadah", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[0] },
  { id: 2, src: foto("21.41.49"), alt: "Panitia Natal MPK menata dekorasi ruangan", judul: "Menata dekorasi", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[1] },
  { id: 3, src: foto("21.41.40 (1)"), alt: "Suasana kebersamaan anggota MPK saat perayaan Natal", judul: "Kebersamaan MPK", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[2] },
  { id: 4, src: foto("21.41.41 (1)"), alt: "Peserta mengikuti rangkaian acara Natal MPK", judul: "Rangkaian acara", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[0] },
  { id: 5, src: foto("21.41.42 (1)"), alt: "Dokumentasi kegiatan panitia Natal MPK", judul: "Kerja panitia", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[1] },
  { id: 6, src: foto("21.41.43 (1)"), alt: "Anggota MPK berfoto bersama dengan latar dekorasi Natal", judul: "Foto bersama", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[2] },
  { id: 7, src: foto("21.41.44 (1)"), alt: "Peserta menikmati perjamuan Natal bersama", judul: "Perjamuan bersama", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[0] },
  { id: 8, src: foto("21.41.45 (1)"), alt: "Kegiatan salam-salaman antaranggota MPK", judul: "Tukar kado", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[1] },
  { id: 9, src: foto("21.41.46 (1)"), alt: "Permainan kelompok yang diikuti peserta Natal MPK", judul: "Permainan kelompok", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[2] },
  { id: 10, src: foto("21.41.47 (1)"), alt: "Panitia dan anggota MPK saat penutupan acara", judul: "Penutupan acara", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[0] },
  { id: 11, src: foto("21.41.48 (1)"), alt: "Momen kebersamaan panitia setelah acara selesai", judul: "Momen akhir acara", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[1] },
  { id: 12, src: foto("21.41.49 (1)"), alt: "Seluruh panitia Natal MPK berpose bersama", judul: "Panitia Natal MPK", lokasi: LOKASI_GALERI, tanggal: TANGGAL_GALERI, fotografer: FOTOGRAFER[2] }
];

const HERO_FOTO = foto("21.41.50 (1)");
const TENTANG_FOTO = foto("21.41.50 (2)");

const KEUNGGULAN = [
  { ikon: "🕯️", judul: "Ibadah Khusyuk", teks: "Ibadah Natal yang tertata dan penuh makna bagi seluruh anggota MPK." },
  { ikon: "🤝", judul: "Kebersamaan", teks: "Panitia dan peserta bekerja sama dalam suasana kekeluargaan." },
  { ikon: "🎁", judul: "Berbagi Kasih", teks: "salam-salaman dan perjamuan bersama sebagai wujud kasih Natal." }
];

const TIM = [
  { nama: "[Nama Anggota 1]", nim: "[NIM 1]", bagian: "[Bagian yang dikerjakan 1]" },
  { nama: "[Nama Anggota 2]", nim: "[NIM 2]", bagian: "[Bagian yang dikerjakan 2]" },
  { nama: "[Nama Anggota 3]", nim: "[NIM 3]", bagian: "[Bagian yang dikerjakan 3]" }
];

const NAV_MENU = [
  { href: "index.html", label: "Beranda" },
  { href: "tentang.html", label: "Tentang" },
  { href: "katalog.html", label: "Katalog" },
  { href: "galeri.html", label: "Galeri" },
  { href: "fitur.html", label: "Fitur" },
  { href: "kontak.html", label: "Kontak" }
];
