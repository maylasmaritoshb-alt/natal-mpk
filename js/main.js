"use strict";

/* =========================================================
   Natal MPK - Skrip utama (dimuat di semua halaman)
   Tugas: menu mobile (hamburger), animasi scroll
   (IntersectionObserver), pengisian data situs, dan render
   3 item unggulan di index.html dari js/data.js.
   Bergantung pada js/data.js yang dimuat lebih dulu.
   ========================================================= */

const BREAKPOINT_DESKTOP = "(min-width: 1024px)";
const JUMLAH_UNGGULAN = 3;

/* ---------- Fungsi bantu ---------- */
function buatElemen(tag, kelas, teks) {
  const el = document.createElement(tag);
  if (kelas) {
    el.className = kelas;
  }
  if (teks !== undefined) {
    el.textContent = teks;
  }
  return el;
}

/* ---------- Data situs (SITE di data.js) ---------- */
function isiDataSitus() {
  if (typeof SITE === "undefined") {
    return;
  }

  document.querySelectorAll("[data-site]").forEach(function (el) {
    const nilai = SITE[el.getAttribute("data-site")];
    if (nilai) {
      el.textContent = nilai;
    }
  });

  document.querySelectorAll("[data-site-href]").forEach(function (el) {
    const nilai = SITE[el.getAttribute("data-site-href")];
    if (nilai && nilai.indexOf("[") === -1) {
      el.setAttribute("href", nilai);
    }
  });

  document.querySelectorAll("[data-tahun]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
}

/* ---------- Menu mobile (hamburger) ---------- */
function initMenu() {
  const tombol = document.querySelector(".nav-toggle");
  const menu = document.getElementById("main-nav");
  if (!tombol || !menu) {
    return;
  }

  const mqDesktop = window.matchMedia(BREAKPOINT_DESKTOP);

  function terbuka() {
    return menu.classList.contains("open");
  }

  function sinkronkan() {
    const buka = terbuka();
    tombol.setAttribute("aria-expanded", String(buka));
    tombol.setAttribute("aria-label", buka ? "Tutup menu navigasi" : "Buka menu navigasi");
    menu.inert = !mqDesktop.matches && !buka;
  }

  function atur(buka, kembalikanFokus) {
    menu.classList.toggle("open", buka);
    sinkronkan();
    if (!buka && kembalikanFokus) {
      tombol.focus();
    }
  }

  tombol.addEventListener("click", function () {
    atur(!terbuka(), false);
  });

  menu.addEventListener("click", function (e) {
    if (e.target.closest("a")) {
      atur(false, false);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && terbuka()) {
      atur(false, true);
    }
  });

  document.addEventListener("click", function (e) {
    if (terbuka() && !e.target.closest(".site-header")) {
      atur(false, false);
    }
  });

  mqDesktop.addEventListener("change", function () {
    menu.classList.remove("open");
    sinkronkan();
  });

  sinkronkan();
}

/* ---------- Animasi scroll (IntersectionObserver) ---------- */
let pengamatReveal = null;

function tampilkanElemen(el) {
  el.classList.add("visible");
}

function observeReveal(wadah) {
  const daftar = (wadah || document).querySelectorAll(".reveal:not(.visible)");

  if (!("IntersectionObserver" in window)) {
    daftar.forEach(tampilkanElemen);
    return;
  }

  if (!pengamatReveal) {
    pengamatReveal = new IntersectionObserver(
      function (entri) {
        entri.forEach(function (e) {
          if (e.isIntersecting) {
            tampilkanElemen(e.target);
            pengamatReveal.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
  }

  daftar.forEach(function (el) {
    const induk = el.parentElement;
    if (induk && induk.classList.contains("grid")) {
      const kembar = Array.prototype.filter.call(induk.children, function (c) {
        return c.classList.contains("reveal");
      });
      el.style.transitionDelay = Math.min(kembar.indexOf(el), 5) * 0.1 + "s";
    }
    pengamatReveal.observe(el);
  });
}

/* ---------- 3 item unggulan di beranda ---------- */
function ambilUnggulan() {
  const unggulan = KATALOG.filter(function (item) {
    return item.unggulan;
  });
  if (unggulan.length >= JUMLAH_UNGGULAN) {
    return unggulan.slice(0, JUMLAH_UNGGULAN);
  }
  const sisa = KATALOG.filter(function (item) {
    return !item.unggulan;
  });
  return unggulan.concat(sisa).slice(0, JUMLAH_UNGGULAN);
}

function buatKartuUnggulan(item) {
  const kartu = buatElemen("article", "card reveal");

  const gambar = buatElemen("img", "card-img");
  gambar.src = item.foto;
  gambar.alt = "Dokumentasi " + item.nama;
  gambar.width = 640;
  gambar.height = 480;
  gambar.loading = "lazy";

  const isi = buatElemen("div", "card-body");
  const lencana = buatElemen("span", "badge", item.kategori);
  const judul = buatElemen("h3", "", item.nama);
  const ringkasan = buatElemen("p", "", item.ringkasan);
  const waktu = buatElemen("p", "", item.waktu + " | " + item.lokasi);

  const tautan = buatElemen("a", "btn btn-outline", "Lihat Detail");
  tautan.href = "detail.html?id=" + encodeURIComponent(item.id);
  const pembaca = buatElemen("span", "sr-only", " " + item.nama);
  tautan.appendChild(pembaca);

  isi.append(lencana, judul, ringkasan, waktu, tautan);
  kartu.append(gambar, isi);
  return kartu;
}

function renderUnggulan() {
  const wadah = document.getElementById("item-unggulan");
  if (!wadah || typeof KATALOG === "undefined") {
    return;
  }

  wadah.textContent = "";
  const daftar = ambilUnggulan();

  if (daftar.length === 0) {
    wadah.appendChild(buatElemen("p", "empty-state", "Belum ada acara unggulan yang dapat ditampilkan."));
    return;
  }

  daftar.forEach(function (item) {
    wadah.appendChild(buatKartuUnggulan(item));
  });
  observeReveal(wadah);
}

/* ---------- Mulai ---------- */
document.addEventListener("DOMContentLoaded", function () {
  isiDataSitus();
  initMenu();
  renderUnggulan();
  observeReveal(document);
});
