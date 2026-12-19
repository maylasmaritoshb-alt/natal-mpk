"use strict";

/* =========================================================
   Natal MPK - Skrip katalog dan detail (Fase 3)
   - katalog.html : render seluruh item, pencarian real-time,
                    dan filter kategori secara bersamaan.
   - detail.html  : baca ?id= dengan URLSearchParams, render
                    rincian dan item terkait.
   Dimuat setelah js/data.js dan js/main.js (memakai
   buatElemen dan observeReveal dari main.js).
   ========================================================= */

const SEMUA_KATEGORI = "Semua";
const JUMLAH_TERKAIT = 3;

const statusKatalog = {
  kataKunci: "",
  kategori: SEMUA_KATEGORI
};

/* ---------- Fungsi bantu ---------- */
function urlDetail(id) {
  return "detail.html?id=" + encodeURIComponent(id);
}

function jalankanReveal(wadah) {
  if (typeof observeReveal === "function") {
    observeReveal(wadah);
  } else {
    wadah.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("visible");
    });
  }
}

function buatKartu(item) {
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
  const waktu = buatElemen("p", "meta", item.waktu + " | " + item.lokasi);

  const tautan = buatElemen("a", "btn btn-outline", "Lihat Detail");
  tautan.href = urlDetail(item.id);
  tautan.appendChild(buatElemen("span", "sr-only", " " + item.nama));

  isi.append(lencana, judul, ringkasan, waktu, tautan);
  kartu.append(gambar, isi);
  return kartu;
}

/* =========================================================
   KATALOG (katalog.html)
   ========================================================= */
function cocokKataKunci(item, kataKunci) {
  if (!kataKunci) {
    return true;
  }
  const gudang = [
    item.nama,
    item.kategori,
    item.ringkasan,
    item.deskripsi,
    item.penanggungJawab,
    item.lokasi,
    item.waktu
  ].join(" ").toLowerCase();

  return kataKunci.split(/\s+/).every(function (kata) {
    return gudang.indexOf(kata) !== -1;
  });
}

function saringKatalog() {
  const kataKunci = statusKatalog.kataKunci.trim().toLowerCase();
  return KATALOG.filter(function (item) {
    const cocokKategori = statusKatalog.kategori === SEMUA_KATEGORI || item.kategori === statusKatalog.kategori;
    return cocokKategori && cocokKataKunci(item, kataKunci);
  });
}

function buatPesanKosong() {
  const pesan = buatElemen("div", "empty-state");
  pesan.appendChild(buatElemen("p", "", "Maaf, belum ada kegiatan yang cocok dengan pencarian Anda."));
  pesan.appendChild(buatElemen("p", "", "Coba kata kunci lain atau pilih kategori yang berbeda."));

  const atur = buatElemen("button", "btn btn-outline btn-sm", "Tampilkan Semua Kegiatan");
  atur.type = "button";
  atur.addEventListener("click", aturUlangFilter);
  pesan.appendChild(atur);
  return pesan;
}

function renderKatalog() {
  const wadah = document.getElementById("daftar-katalog");
  const penghitung = document.getElementById("jumlah-hasil");
  if (!wadah) {
    return;
  }

  const hasil = saringKatalog();
  wadah.textContent = "";

  if (hasil.length === 0) {
    wadah.appendChild(buatPesanKosong());
    if (penghitung) {
      penghitung.textContent = "Tidak ada kegiatan yang ditemukan.";
    }
    return;
  }

  hasil.forEach(function (item) {
    wadah.appendChild(buatKartu(item));
  });

  if (penghitung) {
    penghitung.textContent = "Menampilkan " + hasil.length + " dari " + KATALOG.length + " kegiatan.";
  }
  jalankanReveal(wadah);
}

function tandaiChipAktif() {
  document.querySelectorAll("#filter-kategori .chip").forEach(function (chip) {
    const aktif = chip.dataset.kategori === statusKatalog.kategori;
    chip.classList.toggle("active", aktif);
    chip.setAttribute("aria-pressed", String(aktif));
  });
}

function aturUlangFilter() {
  const kolom = document.getElementById("cari-katalog");
  statusKatalog.kataKunci = "";
  statusKatalog.kategori = SEMUA_KATEGORI;
  if (kolom) {
    kolom.value = "";
    kolom.focus();
  }
  tandaiChipAktif();
  renderKatalog();
}

function renderFilterKategori() {
  const wadah = document.getElementById("filter-kategori");
  if (!wadah) {
    return;
  }

  wadah.textContent = "";
  [SEMUA_KATEGORI].concat(KATEGORI).forEach(function (nama) {
    const chip = buatElemen("button", "chip", nama);
    chip.type = "button";
    chip.dataset.kategori = nama;
    chip.setAttribute("aria-pressed", "false");
    wadah.appendChild(chip);
  });

  wadah.addEventListener("click", function (e) {
    const chip = e.target.closest(".chip");
    if (!chip) {
      return;
    }
    statusKatalog.kategori = chip.dataset.kategori;
    tandaiChipAktif();
    renderKatalog();
  });

  tandaiChipAktif();
}

function initKatalog() {
  const wadah = document.getElementById("daftar-katalog");
  if (!wadah) {
    return;
  }

  const form = document.getElementById("form-katalog");
  const kolom = document.getElementById("cari-katalog");

  renderFilterKategori();

  if (kolom) {
    kolom.addEventListener("input", function () {
      statusKatalog.kataKunci = kolom.value;
      renderKatalog();
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
    });
  }

  renderKatalog();
}

/* =========================================================
   DETAIL (detail.html)
   ========================================================= */
function buatDaftarRincian(item) {
  const daftar = buatElemen("ul", "detail-list");
  [
    ["Jadwal", item.waktu],
    ["Lokasi", item.lokasi],
    ["Penanggung jawab", item.penanggungJawab]
  ].forEach(function (baris) {
    const li = buatElemen("li");
    li.appendChild(buatElemen("strong", "", baris[0] + ": "));
    li.appendChild(document.createTextNode(baris[1]));
    daftar.appendChild(li);
  });
  return daftar;
}

function buatDaftarKebutuhan(item) {
  const daftar = buatElemen("ul", "detail-list");
  item.kebutuhan.forEach(function (butir) {
    daftar.appendChild(buatElemen("li", "", butir));
  });
  return daftar;
}

function buatTombolKembali() {
  const tautan = buatElemen("a", "btn btn-secondary", "Kembali ke Katalog");
  tautan.href = "katalog.html";
  return tautan;
}

function cariItem(idMentah) {
  if (idMentah === null || idMentah.trim() === "") {
    return null;
  }
  const id = idMentah.trim();
  return KATALOG.find(function (item) {
    return String(item.id) === id;
  }) || null;
}

function renderDetailTidakDitemukan(wadah) {
  const judul = document.getElementById("judul-halaman");
  const kategoriHero = document.getElementById("kategori-hero");
  const bagianTerkait = document.getElementById("bagian-terkait");

  document.title = "Data Tidak Ditemukan | Natal MPK";
  if (judul) {
    judul.textContent = "Data Tidak Ditemukan";
  }
  if (kategoriHero) {
    kategoriHero.textContent = "Kegiatan yang Anda cari tidak tersedia";
  }
  if (bagianTerkait) {
    bagianTerkait.hidden = true;
  }

  wadah.textContent = "";
  const pesan = buatElemen("div", "empty-state");
  pesan.appendChild(buatElemen("p", "", "Data tidak ditemukan. Kegiatan yang Anda cari mungkin sudah dipindahkan atau alamat tautannya kurang tepat."));
  pesan.appendChild(buatTombolKembali());
  wadah.appendChild(pesan);
}

function renderDetailItem(wadah, item) {
  const judul = document.getElementById("judul-halaman");
  const kategoriHero = document.getElementById("kategori-hero");

  document.title = item.nama + " | Natal MPK";
  const deskripsiMeta = document.querySelector('meta[name="description"]');
  if (deskripsiMeta) {
    deskripsiMeta.setAttribute("content", item.ringkasan);
  }
  if (judul) {
    judul.textContent = item.nama;
  }
  if (kategoriHero) {
    kategoriHero.textContent = "Kategori: " + item.kategori;
  }

  wadah.textContent = "";
  const tata = buatElemen("div", "detail-layout");

  const gambar = buatElemen("img", "detail-img");
  gambar.src = item.foto;
  gambar.alt = "Dokumentasi " + item.nama + " pada perayaan Natal MPK di " + item.lokasi;
  gambar.width = 800;
  gambar.height = 600;

  const teks = buatElemen("div");
  teks.appendChild(buatElemen("span", "badge", item.kategori));
  teks.appendChild(buatElemen("h2", "", "Deskripsi Kegiatan"));
  teks.appendChild(buatElemen("p", "", item.deskripsi));
  teks.appendChild(buatElemen("h2", "", "Jadwal dan Rincian"));
  teks.appendChild(buatDaftarRincian(item));
  teks.appendChild(buatElemen("h2", "", "Kebutuhan Kegiatan"));
  teks.appendChild(buatDaftarKebutuhan(item));

  const aksi = buatElemen("div", "actions");
  aksi.appendChild(buatTombolKembali());
  teks.appendChild(aksi);

  tata.append(gambar, teks);
  wadah.appendChild(tata);
}

function ambilTerkait(item) {
  const sekategori = KATALOG.filter(function (lain) {
    return lain.id !== item.id && lain.kategori === item.kategori;
  });
  const lainnya = KATALOG.filter(function (lain) {
    return lain.id !== item.id && lain.kategori !== item.kategori;
  });
  return sekategori.concat(lainnya).slice(0, JUMLAH_TERKAIT);
}

function renderTerkait(item) {
  const bagian = document.getElementById("bagian-terkait");
  const wadah = document.getElementById("item-terkait");
  if (!bagian || !wadah) {
    return;
  }

  const daftar = ambilTerkait(item);
  wadah.textContent = "";
  if (daftar.length === 0) {
    bagian.hidden = true;
    return;
  }

  daftar.forEach(function (lain) {
    wadah.appendChild(buatKartu(lain));
  });
  bagian.hidden = false;
  jalankanReveal(wadah);
}

function initDetail() {
  const wadah = document.getElementById("detail-isi");
  if (!wadah) {
    return;
  }

  const parameter = new URLSearchParams(window.location.search);
  const item = cariItem(parameter.get("id"));

  if (!item) {
    renderDetailTidakDitemukan(wadah);
    return;
  }

  renderDetailItem(wadah, item);
  renderTerkait(item);
}

/* ---------- Mulai ---------- */
document.addEventListener("DOMContentLoaded", function () {
  if (typeof KATALOG === "undefined" || typeof buatElemen !== "function") {
    return;
  }
  initKatalog();
  initDetail();
});
