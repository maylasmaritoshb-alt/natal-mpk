"use strict";

/* =========================================================
   Natal MPK - Skrip interaktif (Fase 4)
   - galeri.html : render galeri dari GALERI + lightbox buatan sendiri
   - fitur.html  : Kalkulator Anggaran Panitia + riwayat localStorage
   - kontak.html : validasi form inline, pesan tersimpan di
                   localStorage, dan profil anggota tim
   Dimuat setelah js/data.js dan js/main.js (memakai buatElemen
   dan observeReveal dari main.js).
   ========================================================= */

const KUNCI_ANGGARAN = "natalMPK.anggaran";
const KUNCI_PESAN = "natalMPK.pesan";

const ATURAN = {
  namaMin: 3,
  namaMaks: 60,
  waAwalan: "08",
  waMin: 10,
  waMaks: 13,
  pesanMin: 10,
  pesanMaks: 500,
  itemMin: 3,
  itemMaks: 60,
  jumlahMaks: 10000,
  hargaMaks: 1000000000,
  anggaranMaks: 100000000000,
  pesanTersimpanMaks: 50
};

/* ---------- Fungsi bantu umum ---------- */
function bacaStorage(kunci, nilaiAwal) {
  try {
    const mentah = window.localStorage.getItem(kunci);
    return mentah === null ? nilaiAwal : JSON.parse(mentah);
  } catch (e) {
    return nilaiAwal;
  }
}

function tulisStorage(kunci, nilai) {
  try {
    window.localStorage.setItem(kunci, JSON.stringify(nilai));
    return true;
  } catch (e) {
    return false;
  }
}

function hapusStorage(kunci) {
  try {
    window.localStorage.removeItem(kunci);
  } catch (e) {
    /* penyimpanan tidak tersedia: data hanya ada di memori halaman */
  }
}

function formatRp(angka) {
  return "Rp" + Number(angka).toLocaleString("id-ID");
}

function formatWaktu(iso) {
  const tanggal = new Date(iso);
  if (isNaN(tanggal.getTime())) {
    return "";
  }
  return tanggal.toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function buatId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function mulaiReveal(wadah) {
  if (typeof observeReveal === "function") {
    observeReveal(wadah);
  } else {
    wadah.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("visible");
    });
  }
}

/* ---------- Bantuan form: error inline di bawah kolom ---------- */
function setError(input, pesan) {
  const wadahError = document.getElementById(input.id + "-error");
  if (wadahError) {
    wadahError.textContent = pesan || "";
  }
  input.classList.toggle("is-invalid", Boolean(pesan));
  if (pesan) {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
}

function bersihkanErrorSaatMengetik(form) {
  form.querySelectorAll("input, select, textarea").forEach(function (el) {
    const hapus = function () {
      if (el.classList.contains("is-invalid")) {
        setError(el, "");
      }
    };
    el.addEventListener("input", hapus);
    el.addEventListener("change", hapus);
  });
}

function jalankanValidasi(daftar) {
  let pertamaSalah = null;
  daftar.forEach(function (aturan) {
    const pesan = aturan.periksa(aturan.input.value);
    setError(aturan.input, pesan);
    if (pesan && !pertamaSalah) {
      pertamaSalah = aturan.input;
    }
  });
  if (pertamaSalah) {
    pertamaSalah.focus();
    return false;
  }
  return true;
}

function setStatus(el, pesan, jenis) {
  if (!el) {
    return;
  }
  el.textContent = pesan || "";
  el.className = "form-status" + (jenis ? " " + jenis : "");
  el.hidden = !pesan;
}

function parseAngka(teks) {
  const bersih = String(teks).trim();
  if (/^\d+$/.test(bersih)) {
    return Number(bersih);
  }
  if (/^\d{1,3}(\.\d{3})+$/.test(bersih)) {
    return Number(bersih.replace(/\./g, ""));
  }
  return NaN;
}

function ambilInisial(nama) {
  const huruf = String(nama)
    .split(/\s+/)
    .map(function (kata) {
      const cocok = kata.match(/\p{L}/u);
      return cocok ? cocok[0] : "";
    })
    .filter(Boolean);
  if (huruf.length === 0) {
    return "?";
  }
  return (huruf[0] + (huruf.length > 1 ? huruf[1] : "")).toUpperCase();
}

/* =========================================================
   GALERI + LIGHTBOX
   ========================================================= */
function buatKartuGaleri(foto, indeks) {
  const gambarEl = buatElemen("figure", "gallery-item reveal");

  const tombol = buatElemen("button", "gallery-btn");
  tombol.type = "button";
  tombol.setAttribute("aria-haspopup", "dialog");
  tombol.setAttribute("aria-label", "Perbesar foto: " + foto.judul);
  tombol.dataset.indeks = String(indeks);

  const gambar = buatElemen("img");
  gambar.src = foto.src;
  gambar.alt = foto.alt;
  gambar.width = 640;
  gambar.height = 480;
  gambar.loading = indeks < 3 ? "eager" : "lazy";
  tombol.appendChild(gambar);

  const keterangan = buatElemen("figcaption");
  keterangan.appendChild(buatElemen("strong", "", foto.judul));
  keterangan.appendChild(buatElemen("span", "meta galeri-baris", "Lokasi: " + foto.lokasi));
  keterangan.appendChild(buatElemen("span", "meta galeri-baris", "Tanggal: " + foto.tanggal));
  keterangan.appendChild(buatElemen("span", "meta galeri-baris", "Difoto oleh: " + foto.fotografer));

  gambarEl.append(tombol, keterangan);
  return gambarEl;
}

function initGaleri() {
  const grid = document.getElementById("galeri-grid");
  const kotak = document.getElementById("lightbox");
  if (!grid || !kotak || typeof GALERI === "undefined") {
    return;
  }

  const gambarBesar = document.getElementById("lightbox-gambar");
  const keterangan = document.getElementById("lightbox-keterangan");
  const tombolTutup = kotak.querySelector(".lightbox-close");
  const tombolSebelumnya = kotak.querySelector(".lightbox-prev");
  const tombolBerikutnya = kotak.querySelector(".lightbox-next");
  const gambarTerpicu = { el: null };
  let indeksAktif = 0;
  let sentuhAwalX = null;

  GALERI.forEach(function (foto, i) {
    grid.appendChild(buatKartuGaleri(foto, i));
  });
  mulaiReveal(grid);

  function terbuka() {
    return kotak.classList.contains("open");
  }

  function praMuat(indeks) {
    const gambar = new Image();
    gambar.src = GALERI[(indeks + GALERI.length) % GALERI.length].src;
  }

  function tampilkan(indeks) {
    indeksAktif = (indeks + GALERI.length) % GALERI.length;
    const foto = GALERI[indeksAktif];

    gambarBesar.src = foto.src;
    gambarBesar.alt = foto.alt;

    keterangan.textContent = "";
    keterangan.appendChild(buatElemen("strong", "", foto.judul));
    keterangan.appendChild(buatElemen("p", "", foto.lokasi + " | " + foto.tanggal));
    keterangan.appendChild(buatElemen("p", "", "Difoto oleh: " + foto.fotografer));
    keterangan.appendChild(buatElemen("p", "lightbox-hitung", "Foto " + (indeksAktif + 1) + " dari " + GALERI.length));

    praMuat(indeksAktif + 1);
    praMuat(indeksAktif - 1);
  }

  function buka(indeks, pemicu) {
    gambarTerpicu.el = pemicu || null;
    tampilkan(indeks);
    kotak.classList.add("open");
    kotak.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    tombolTutup.focus();
  }

  function tutup() {
    if (!terbuka()) {
      return;
    }
    kotak.classList.remove("open");
    kotak.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (gambarTerpicu.el) {
      gambarTerpicu.el.focus();
    }
  }

  grid.addEventListener("click", function (e) {
    const tombol = e.target.closest(".gallery-btn");
    if (tombol) {
      buka(Number(tombol.dataset.indeks), tombol);
    }
  });

  tombolTutup.addEventListener("click", tutup);
  tombolSebelumnya.addEventListener("click", function () {
    tampilkan(indeksAktif - 1);
  });
  tombolBerikutnya.addEventListener("click", function () {
    tampilkan(indeksAktif + 1);
  });

  kotak.addEventListener("click", function (e) {
    if (e.target === kotak) {
      tutup();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!terbuka()) {
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      tutup();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      tampilkan(indeksAktif - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      tampilkan(indeksAktif + 1);
    } else if (e.key === "Tab") {
      const fokusable = [tombolSebelumnya, tombolTutup, tombolBerikutnya];
      const pertama = fokusable[0];
      const terakhir = fokusable[fokusable.length - 1];
      if (e.shiftKey && document.activeElement === pertama) {
        e.preventDefault();
        terakhir.focus();
      } else if (!e.shiftKey && document.activeElement === terakhir) {
        e.preventDefault();
        pertama.focus();
      } else if (fokusable.indexOf(document.activeElement) === -1) {
        e.preventDefault();
        tombolTutup.focus();
      }
    }
  });

  kotak.addEventListener("touchstart", function (e) {
    sentuhAwalX = e.changedTouches[0].clientX;
  }, { passive: true });

  kotak.addEventListener("touchend", function (e) {
    if (sentuhAwalX === null) {
      return;
    }
    const selisih = e.changedTouches[0].clientX - sentuhAwalX;
    sentuhAwalX = null;
    if (Math.abs(selisih) > 50) {
      tampilkan(indeksAktif + (selisih < 0 ? 1 : -1));
    }
  }, { passive: true });
}

/* =========================================================
   FITUR: KALKULATOR ANGGARAN PANITIA
   ========================================================= */
function normalisasiAnggaran(data) {
  const hasil = { anggaran: null, item: [] };
  if (!data || typeof data !== "object") {
    return hasil;
  }
  if (Number.isFinite(data.anggaran) && data.anggaran > 0) {
    hasil.anggaran = data.anggaran;
  }
  if (Array.isArray(data.item)) {
    hasil.item = data.item
      .filter(function (i) {
        return i && typeof i.nama === "string" && Number.isFinite(i.jumlah) && Number.isFinite(i.harga);
      })
      .map(function (i) {
        return {
          id: String(i.id || buatId()),
          kategori: String(i.kategori || "Lainnya"),
          nama: i.nama,
          jumlah: i.jumlah,
          harga: i.harga,
          waktu: String(i.waktu || "")
        };
      });
  }
  return hasil;
}

function hitungTotal(daftar) {
  return daftar.reduce(function (jumlah, i) {
    return jumlah + i.jumlah * i.harga;
  }, 0);
}

function initFitur() {
  const formItem = document.getElementById("form-pengeluaran");
  const formAnggaran = document.getElementById("form-anggaran");
  if (!formItem || !formAnggaran) {
    return;
  }

  const pilihKategori = document.getElementById("pilih-kategori");
  const namaItem = document.getElementById("nama-item");
  const jumlahItem = document.getElementById("jumlah-item");
  const hargaItem = document.getElementById("harga-item");
  const inputAnggaran = document.getElementById("input-anggaran");
  const pratinjau = document.getElementById("subtotal-preview");
  const statusItem = document.getElementById("status-pengeluaran");
  const statusAnggaran = document.getElementById("status-anggaran");
  const statusRingkasan = document.getElementById("status-ringkasan");
  const statusRiwayat = document.getElementById("status-riwayat");
  const totalEl = document.getElementById("total-pengeluaran");
  const anggaranEl = document.getElementById("nilai-anggaran");
  const sisaEl = document.getElementById("nilai-sisa");
  const jumlahItemEl = document.getElementById("jumlah-baris");
  const progress = document.getElementById("progress-anggaran");
  const progressBar = document.getElementById("progress-bar");
  const progressLabel = document.getElementById("progress-label");
  const rincian = document.getElementById("rincian-kategori");
  const daftarRiwayat = document.getElementById("daftar-riwayat");
  const tombolHapus = document.getElementById("hapus-riwayat");
  const judulRiwayat = document.getElementById("judul-riwayat");

  let state = normalisasiAnggaran(bacaStorage(KUNCI_ANGGARAN, null));
  let penyimpananAktif = true;
  let timerKonfirmasi = null;

  function simpan() {
    penyimpananAktif = tulisStorage(KUNCI_ANGGARAN, state);
    return penyimpananAktif;
  }

  /* ----- Pilihan kategori ----- */
  pilihKategori.appendChild(new Option("Pilih seksi atau kategori", ""));
  KATEGORI.forEach(function (nama) {
    pilihKategori.appendChild(new Option(nama, nama));
  });
  pilihKategori.appendChild(new Option("Lainnya", "Lainnya"));

  /* ----- Render ringkasan ----- */
  function renderRincian() {
    rincian.textContent = "";
    const peta = {};
    state.item.forEach(function (i) {
      peta[i.kategori] = (peta[i.kategori] || 0) + i.jumlah * i.harga;
    });
    const nama = Object.keys(peta);
    if (nama.length === 0) {
      const kosong = buatElemen("li", "", "Belum ada pengeluaran yang dihitung.");
      rincian.appendChild(kosong);
      return;
    }
    nama.forEach(function (k) {
      const baris = buatElemen("li");
      baris.appendChild(buatElemen("strong", "", k + ": "));
      baris.appendChild(document.createTextNode(formatRp(peta[k])));
      rincian.appendChild(baris);
    });
  }

  function renderRingkasan() {
    const total = hitungTotal(state.item);
    totalEl.textContent = formatRp(total);
    jumlahItemEl.textContent = String(state.item.length);

    if (state.anggaran === null) {
      anggaranEl.textContent = "Belum diatur";
      sisaEl.textContent = "-";
      progress.setAttribute("aria-valuenow", "0");
      progressBar.style.width = "0%";
      progressLabel.textContent = "Atur anggaran untuk melihat persentase pemakaian.";
      setStatus(statusRingkasan, "", "");
    } else {
      const sisa = state.anggaran - total;
      const persen = Math.min(100, Math.round((total / state.anggaran) * 100));
      anggaranEl.textContent = formatRp(state.anggaran);
      sisaEl.textContent = sisa >= 0 ? formatRp(sisa) : "Kurang " + formatRp(Math.abs(sisa));
      progress.setAttribute("aria-valuenow", String(persen));
      progressBar.style.width = persen + "%";
      progressLabel.textContent = "Pemakaian anggaran: " + Math.round((total / state.anggaran) * 100) + "%";
      if (sisa < 0) {
        setStatus(statusRingkasan, "Perhatian: pengeluaran melebihi anggaran sebesar " + formatRp(Math.abs(sisa)) + ".", "error");
      } else {
        setStatus(statusRingkasan, "", "");
      }
    }
    renderRincian();
  }

  /* ----- Render riwayat ----- */
  function resetTombolHapus() {
    clearTimeout(timerKonfirmasi);
    tombolHapus.dataset.konfirmasi = "0";
    tombolHapus.textContent = "Hapus Riwayat";
  }

  function buatBarisRiwayat(i) {
    const baris = buatElemen("li", "list-item");

    const kepala = buatElemen("div", "list-item-head");
    const info = buatElemen("div");
    info.appendChild(buatElemen("strong", "", i.nama));
    info.appendChild(buatElemen("p", "meta", i.kategori + " | " + i.jumlah.toLocaleString("id-ID") + " x " + formatRp(i.harga) + " = " + formatRp(i.jumlah * i.harga)));
    if (i.waktu) {
      info.appendChild(buatElemen("p", "meta", "Dicatat: " + formatWaktu(i.waktu)));
    }

    const hapus = buatElemen("button", "btn btn-danger btn-sm", "Hapus");
    hapus.type = "button";
    hapus.dataset.id = i.id;
    hapus.appendChild(buatElemen("span", "sr-only", " " + i.nama));

    kepala.append(info, hapus);
    baris.appendChild(kepala);
    return baris;
  }

  function renderRiwayat() {
    daftarRiwayat.textContent = "";
    if (state.item.length === 0) {
      daftarRiwayat.appendChild(buatElemen("li", "empty-state", "Riwayat masih kosong. Tambahkan pengeluaran pertama pada formulir di atas."));
      tombolHapus.disabled = true;
      resetTombolHapus();
      return;
    }
    state.item.forEach(function (i) {
      daftarRiwayat.appendChild(buatBarisRiwayat(i));
    });
    tombolHapus.disabled = false;
  }

  function renderSemua() {
    renderRingkasan();
    renderRiwayat();
  }

  function peringatanPenyimpanan() {
    if (!penyimpananAktif) {
      setStatus(statusRiwayat, "Penyimpanan peramban tidak tersedia, jadi data hanya tampil selama halaman ini terbuka.", "error");
    }
  }

  /* ----- Pratinjau subtotal ----- */
  function perbaruiPratinjau() {
    const jumlah = parseAngka(jumlahItem.value);
    const harga = parseAngka(hargaItem.value);
    if (Number.isFinite(jumlah) && Number.isFinite(harga)) {
      pratinjau.textContent = "Subtotal: " + formatRp(jumlah * harga);
    } else {
      pratinjau.textContent = "Subtotal: Rp0";
    }
  }
  jumlahItem.addEventListener("input", perbaruiPratinjau);
  hargaItem.addEventListener("input", perbaruiPratinjau);

  /* ----- Validasi ----- */
  function periksaKategori(nilai) {
    return nilai ? "" : "Pilih seksi atau kategori pengeluaran.";
  }

  function periksaNamaItem(nilai) {
    const teks = nilai.trim();
    if (!teks) {
      return "Nama pengeluaran wajib diisi.";
    }
    if (teks.length < ATURAN.itemMin) {
      return "Nama pengeluaran minimal " + ATURAN.itemMin + " karakter.";
    }
    return "";
  }

  function periksaJumlah(nilai) {
    if (!nilai.trim()) {
      return "Jumlah wajib diisi.";
    }
    const angka = parseAngka(nilai);
    if (!Number.isFinite(angka)) {
      return "Jumlah hanya boleh berisi angka bulat, contoh: 10.";
    }
    if (angka < 1) {
      return "Jumlah minimal 1.";
    }
    if (angka > ATURAN.jumlahMaks) {
      return "Jumlah maksimal " + ATURAN.jumlahMaks.toLocaleString("id-ID") + ".";
    }
    return "";
  }

  function periksaHarga(nilai) {
    if (!nilai.trim()) {
      return "Harga satuan wajib diisi.";
    }
    const angka = parseAngka(nilai);
    if (!Number.isFinite(angka)) {
      return "Harga hanya boleh berisi angka, contoh: 25000 atau 25.000.";
    }
    if (angka < 1) {
      return "Harga satuan minimal Rp1.";
    }
    if (angka > ATURAN.hargaMaks) {
      return "Harga satuan terlalu besar.";
    }
    return "";
  }

  function periksaAnggaran(nilai) {
    if (!nilai.trim()) {
      return "Total anggaran wajib diisi.";
    }
    const angka = parseAngka(nilai);
    if (!Number.isFinite(angka)) {
      return "Anggaran hanya boleh berisi angka, contoh: 5000000 atau 5.000.000.";
    }
    if (angka < 1) {
      return "Anggaran harus lebih dari 0.";
    }
    if (angka > ATURAN.anggaranMaks) {
      return "Anggaran terlalu besar.";
    }
    return "";
  }

  bersihkanErrorSaatMengetik(formItem);
  bersihkanErrorSaatMengetik(formAnggaran);

  /* ----- Kirim form pengeluaran ----- */
  formItem.addEventListener("submit", function (e) {
    e.preventDefault();
    setStatus(statusItem, "", "");

    const valid = jalankanValidasi([
      { input: pilihKategori, periksa: periksaKategori },
      { input: namaItem, periksa: periksaNamaItem },
      { input: jumlahItem, periksa: periksaJumlah },
      { input: hargaItem, periksa: periksaHarga }
    ]);
    if (!valid) {
      return;
    }

    const entri = {
      id: buatId(),
      kategori: pilihKategori.value,
      nama: namaItem.value.trim(),
      jumlah: parseAngka(jumlahItem.value),
      harga: parseAngka(hargaItem.value),
      waktu: new Date().toISOString()
    };
    state.item.unshift(entri);
    simpan();
    renderSemua();

    formItem.reset();
    perbaruiPratinjau();
    setStatus(statusItem, "Tersimpan: " + entri.nama + " (" + formatRp(entri.jumlah * entri.harga) + ").", "success");
    setStatus(statusRiwayat, "", "");
    peringatanPenyimpanan();
    namaItem.focus();
  });

  /* ----- Kirim form anggaran ----- */
  formAnggaran.addEventListener("submit", function (e) {
    e.preventDefault();
    setStatus(statusAnggaran, "", "");

    if (!jalankanValidasi([{ input: inputAnggaran, periksa: periksaAnggaran }])) {
      return;
    }

    state.anggaran = parseAngka(inputAnggaran.value);
    simpan();
    inputAnggaran.value = String(state.anggaran);
    renderRingkasan();
    setStatus(statusAnggaran, "Anggaran disimpan: " + formatRp(state.anggaran) + ".", "success");
    if (!penyimpananAktif) {
      setStatus(statusAnggaran, "Anggaran dihitung, tetapi penyimpanan peramban tidak tersedia.", "error");
    }
  });

  /* ----- Hapus satu baris ----- */
  daftarRiwayat.addEventListener("click", function (e) {
    const tombol = e.target.closest("button[data-id]");
    if (!tombol) {
      return;
    }
    const idHapus = tombol.dataset.id;
    const posisi = state.item.findIndex(function (i) {
      return i.id === idHapus;
    });
    if (posisi === -1) {
      return;
    }
    const nama = state.item[posisi].nama;
    state.item.splice(posisi, 1);
    simpan();
    renderSemua();
    setStatus(statusRiwayat, "Baris \"" + nama + "\" dihapus dari riwayat.", "success");
    peringatanPenyimpanan();

    const sisaTombol = daftarRiwayat.querySelectorAll("button[data-id]");
    if (sisaTombol.length > 0) {
      sisaTombol[Math.min(posisi, sisaTombol.length - 1)].focus();
    } else {
      judulRiwayat.focus();
    }
  });

  /* ----- Hapus seluruh riwayat (dua langkah, tanpa alert/confirm) ----- */
  tombolHapus.addEventListener("click", function () {
    if (state.item.length === 0) {
      return;
    }
    if (tombolHapus.dataset.konfirmasi !== "1") {
      tombolHapus.dataset.konfirmasi = "1";
      tombolHapus.textContent = "Klik lagi untuk menghapus semua";
      timerKonfirmasi = setTimeout(resetTombolHapus, 5000);
      return;
    }
    resetTombolHapus();
    state.item = [];
    simpan();
    renderSemua();
    setStatus(statusRiwayat, "Seluruh riwayat pengeluaran telah dihapus. Pengaturan anggaran tetap tersimpan.", "success");
    peringatanPenyimpanan();
    judulRiwayat.focus();
  });

  tombolHapus.addEventListener("blur", resetTombolHapus);

  /* ----- Tampilan awal dari localStorage ----- */
  if (state.anggaran !== null) {
    inputAnggaran.value = String(state.anggaran);
  }
  resetTombolHapus();
  renderSemua();
}

/* =========================================================
   KONTAK: FORM PESAN + PROFIL TIM
   ========================================================= */
function normalisasiPesan(data) {
  if (!Array.isArray(data)) {
    return [];
  }
  return data
    .filter(function (p) {
      return p && typeof p.nama === "string" && typeof p.wa === "string" && typeof p.pesan === "string";
    })
    .map(function (p) {
      return { id: String(p.id || buatId()), nama: p.nama, wa: p.wa, pesan: p.pesan, waktu: String(p.waktu || "") };
    })
    .slice(0, ATURAN.pesanTersimpanMaks);
}

function initKontak() {
  const form = document.getElementById("form-kontak");
  const daftar = document.getElementById("daftar-pesan");
  if (!form || !daftar) {
    return;
  }

  const inputNama = document.getElementById("kontak-nama");
  const inputWa = document.getElementById("kontak-wa");
  const inputPesan = document.getElementById("kontak-pesan");
  const status = document.getElementById("status-kontak");
  const statusDaftar = document.getElementById("status-daftar-pesan");
  const tombolHapus = document.getElementById("hapus-pesan");
  const penghitung = document.getElementById("hitung-pesan");
  const judulDaftar = document.getElementById("judul-pesan");

  let pesan = normalisasiPesan(bacaStorage(KUNCI_PESAN, []));
  let timerKonfirmasi = null;

  function periksaNama(nilai) {
    const teks = nilai.trim();
    if (!teks) {
      return "Nama lengkap wajib diisi.";
    }
    if (teks.length < ATURAN.namaMin) {
      return "Nama lengkap minimal " + ATURAN.namaMin + " karakter.";
    }
    if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(teks)) {
      return "Nama hanya boleh berisi huruf, spasi, titik, apostrof, atau tanda hubung.";
    }
    return "";
  }

  function periksaWa(nilai) {
    const teks = nilai.trim();
    if (!teks) {
      return "Nomor WhatsApp wajib diisi.";
    }
    if (!/^\d+$/.test(teks)) {
      return "Nomor WhatsApp hanya boleh berisi angka, tanpa spasi, tanda + atau tanda hubung.";
    }
    if (teks.indexOf(ATURAN.waAwalan) !== 0) {
      return "Nomor WhatsApp harus diawali " + ATURAN.waAwalan + ", contoh: 081234567890.";
    }
    if (teks.length < ATURAN.waMin) {
      return "Nomor WhatsApp minimal " + ATURAN.waMin + " digit (baru " + teks.length + " digit).";
    }
    if (teks.length > ATURAN.waMaks) {
      return "Nomor WhatsApp maksimal " + ATURAN.waMaks + " digit (sekarang " + teks.length + " digit).";
    }
    return "";
  }

  function periksaPesan(nilai) {
    const teks = nilai.trim();
    if (!teks) {
      return "Pesan wajib diisi.";
    }
    if (teks.length < ATURAN.pesanMin) {
      return "Pesan minimal " + ATURAN.pesanMin + " karakter (baru " + teks.length + " karakter).";
    }
    if (teks.length > ATURAN.pesanMaks) {
      return "Pesan maksimal " + ATURAN.pesanMaks + " karakter.";
    }
    return "";
  }

  function perbaruiPenghitung() {
    penghitung.textContent = inputPesan.value.length + " / " + ATURAN.pesanMaks + " karakter";
  }

  function resetTombolHapus() {
    clearTimeout(timerKonfirmasi);
    tombolHapus.dataset.konfirmasi = "0";
    tombolHapus.textContent = "Hapus Pesan Tersimpan";
  }

  function buatItemPesan(p) {
    const item = buatElemen("li", "list-item");
    const kepala = buatElemen("div", "list-item-head");
    kepala.appendChild(buatElemen("strong", "", p.nama));
    if (p.waktu) {
      const waktu = buatElemen("time", "meta", formatWaktu(p.waktu));
      waktu.setAttribute("datetime", p.waktu);
      kepala.appendChild(waktu);
    }
    item.appendChild(kepala);
    item.appendChild(buatElemen("p", "meta", "WhatsApp: " + p.wa));
    item.appendChild(buatElemen("p", "isi-pesan", p.pesan));
    return item;
  }

  function renderDaftar() {
    daftar.textContent = "";
    if (pesan.length === 0) {
      daftar.appendChild(buatElemen("li", "empty-state", "Belum ada pesan tersimpan. Pesan yang Anda kirim akan tampil di sini."));
      tombolHapus.disabled = true;
      resetTombolHapus();
      return;
    }
    pesan.forEach(function (p) {
      daftar.appendChild(buatItemPesan(p));
    });
    tombolHapus.disabled = false;
  }

  bersihkanErrorSaatMengetik(form);
  inputPesan.addEventListener("input", perbaruiPenghitung);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setStatus(status, "", "");

    const valid = jalankanValidasi([
      { input: inputNama, periksa: periksaNama },
      { input: inputWa, periksa: periksaWa },
      { input: inputPesan, periksa: periksaPesan }
    ]);
    if (!valid) {
      setStatus(status, "Pesan belum terkirim. Periksa kolom yang ditandai di bawah.", "error");
      return;
    }

    const baru = {
      id: buatId(),
      nama: inputNama.value.trim(),
      wa: inputWa.value.trim(),
      pesan: inputPesan.value.trim(),
      waktu: new Date().toISOString()
    };
    pesan.unshift(baru);
    pesan = pesan.slice(0, ATURAN.pesanTersimpanMaks);
    const tersimpan = tulisStorage(KUNCI_PESAN, pesan);

    renderDaftar();
    mulaiReveal(daftar);
    form.reset();
    perbaruiPenghitung();

    if (tersimpan) {
      setStatus(status, "Terima kasih, " + baru.nama + ". Pesan Anda berhasil dikirim dan tersimpan di bawah.", "success");
    } else {
      setStatus(status, "Pesan tampil di bawah, tetapi penyimpanan peramban tidak tersedia sehingga akan hilang saat halaman ditutup.", "error");
    }
    setStatus(statusDaftar, "", "");
  });

  tombolHapus.addEventListener("click", function () {
    if (pesan.length === 0) {
      return;
    }
    if (tombolHapus.dataset.konfirmasi !== "1") {
      tombolHapus.dataset.konfirmasi = "1";
      tombolHapus.textContent = "Klik lagi untuk menghapus semua";
      timerKonfirmasi = setTimeout(resetTombolHapus, 5000);
      return;
    }
    resetTombolHapus();
    pesan = [];
    hapusStorage(KUNCI_PESAN);
    renderDaftar();
    setStatus(statusDaftar, "Seluruh pesan tersimpan telah dihapus.", "success");
    judulDaftar.focus();
  });

  tombolHapus.addEventListener("blur", resetTombolHapus);

  resetTombolHapus();
  perbaruiPenghitung();
  renderDaftar();
}

function initTim() {
  const wadah = document.getElementById("daftar-tim");
  if (!wadah || typeof TIM === "undefined") {
    return;
  }

  TIM.forEach(function (anggota) {
    const kartu = buatElemen("article", "team-card reveal");
    const avatar = buatElemen("div", "team-avatar", ambilInisial(anggota.nama));
    avatar.setAttribute("aria-hidden", "true");
    kartu.appendChild(avatar);
    kartu.appendChild(buatElemen("h3", "", anggota.nama));
    kartu.appendChild(buatElemen("p", "meta", "NIM: " + anggota.nim));
    kartu.appendChild(buatElemen("p", "", "Bagian: " + anggota.bagian));
    wadah.appendChild(kartu);
  });
  mulaiReveal(wadah);
}

/* ---------- Mulai ---------- */
document.addEventListener("DOMContentLoaded", function () {
  initGaleri();
  initFitur();
  initKontak();
  initTim();
});
