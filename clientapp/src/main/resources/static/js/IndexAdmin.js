document.addEventListener("DOMContentLoaded", function () {
  // =========================================================
  //  PROXY CONFIG (ADMIN)
  // =========================================================
  const API_ROOT = ""; // origin yang sama (clientapp:9002)
  const API = {
    servis:        `${API_ROOT}/admin/api/servis`,
    transaksi:     `${API_ROOT}/admin/api/transaksi`,
    layananServis: `${API_ROOT}/admin/api/layanan-servis`,
  };

  const fmtRp = (n) =>
    (n || 0).toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    });

  const parseDate = (s) => (s ? new Date(s) : null);

  const sameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const isThisMonth = (d) => {
    const t = new Date();
    return d && d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth();
  };

  async function getJSON(u) {
    const r = await fetch(u, { credentials: "include" });
    if (!r.ok) {
      let errText = "";
      try {
        errText = await r.text();
      } catch (e) {
        errText = "Unknown error";
      }
      console.error("API error:", r.status, errText);
      throw new Error(errText || `HTTP ${r.status}`);
    }
    return r.json();
  }

  // ==== fallback pembentukan transaksi dari data servis ====
  function collectTransaksiFromServis(servisList) {
    const hasil = [];
    (servisList || []).forEach((s) => {
      // kalau ada list transaksi
      if (Array.isArray(s.transaksiList)) {
        s.transaksiList.forEach((t) => {
          if (!t.servis) t.servis = s;
          hasil.push(t);
        });
      } else if (Array.isArray(s.transaksis)) {
        s.transaksis.forEach((t) => {
          if (!t.servis) t.servis = s;
          hasil.push(t);
        });
      } else if (s.transaksi) {
        const t = s.transaksi;
        if (!t.servis) t.servis = s;
        hasil.push(t);
      }
    });
    console.log("Transaksi fallback dari servis:", hasil.length);
    return hasil;
  }

  async function fetchAll() {
    const servis = await getJSON(API.servis);

    let transaksiRaw;
    try {
      transaksiRaw = await getJSON(API.transaksi);
    } catch (e) {
      console.warn("Gagal mengambil /admin/api/transaksi, akan fallback dari servis:", e);
      transaksiRaw = null;
    }

    // ====== NORMALISASI DATA TRANSAKSI ======
    let transaksi;
    if (Array.isArray(transaksiRaw)) {
      transaksi = transaksiRaw;
    } else if (Array.isArray(transaksiRaw?.content)) {
      transaksi = transaksiRaw.content;
    } else if (Array.isArray(transaksiRaw?.data)) {
      transaksi = transaksiRaw.data;
    } else if (Array.isArray(transaksiRaw?.items)) {
      transaksi = transaksiRaw.items;
    } else if (transaksiRaw) {
      console.warn("Shape transaksi tidak dikenal, isi raw:", transaksiRaw);
      transaksi = [];
    } else {
      // kalau benar-benar gagal hit API transaksi, bentuk dari servis
      transaksi = collectTransaksiFromServis(servis);
    }

    console.log("Servis loaded:", servis?.length || 0);
    console.log("Transaksi loaded:", transaksi?.length || 0);

    return { servis, transaksi };
  }

  async function fetchAllLayananServis(servisList) {
    try {
      const all = await getJSON(API.layananServis);
      if (Array.isArray(all)) return all;
    } catch (e) {
      console.warn("Gagal fetch /admin/api/layanan-servis, fallback per-servis:", e);
    }

    const per = await Promise.allSettled(
      (servisList || []).map((s) => getJSON(`${API.servis}/${s.id}/layanan`))
    );
    return per
      .filter((p) => p.status === "fulfilled")
      .flatMap((p) => p.value || []);
  }

  function animateValue(el, end, isCurrency = false) {
    const dur = 900,
      start = 0,
      t0 = performance.now();
    function step(t) {
      const p = Math.min((t - t0) / dur, 1),
        v = Math.floor(start + (end - start) * p);
      el.textContent = isCurrency ? fmtRp(v) : v.toLocaleString("id-ID");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function bindKPI({ servis, transaksi }) {
    const today = new Date();

    // Service Hari Ini & Bulan Ini
    const svcHariIni = servis.filter((s) =>
      sameDay(new Date(s.tanggalMasuk), today)
    ).length;

    const svcBulanIni = servis.filter((s) =>
      isThisMonth(new Date(s.tanggalMasuk))
    ).length;

    const elHariIni = document.querySelector('[data-kpi="hariIni"]');
    const elBulanIni = document.querySelector('[data-kpi="bulanIni"]');
    if (elHariIni) animateValue(elHariIni, svcHariIni);
    if (elBulanIni) animateValue(elBulanIni, svcBulanIni);

    // Income & outstanding
    let income = 0,
      outstandingTotal = 0,
      outstandingCount = 0;

    transaksi.forEach((t) => {
      const created =
        parseDate(t.createdAt) ||
        parseDate(t.created_at) ||
        parseDate(t.tanggal) ||
        parseDate(t.servis?.tanggalSelesai);
      const total = Number(t.total || 0);
      const status = String(
        t.status || t.statusPembayaran || ""
      ).toUpperCase();

      if (
        status.includes("SUDAH") ||
        status.includes("PAID") ||
        status.includes("LUNAS")
      ) {
        if (created && isThisMonth(created)) income += total;
      } else {
        outstandingTotal += total;
        outstandingCount++;
      }
    });

    const elInc = document.querySelector('[data-kpi="incomeBulan"]');
    const elOut = document.querySelector('[data-kpi="outstanding"]');
    if (elInc) animateValue(elInc, income, true);
    if (elOut) animateValue(elOut, outstandingTotal, true);

    const inv = document.getElementById("invoiceCount");
    if (inv) inv.textContent = (outstandingCount || 0).toLocaleString("id-ID");

    // ===== Progress penyelesaian =====
    const norm = (s) => (s || "").toString().toLowerCase();
    const cSelesai = servis.filter((s) => norm(s.status).includes("selesai")).length;

    // FIX: semua yang BUKAN selesai dianggap Menunggu
    const totalServis = servis.length || 0;
    const cMen = Math.max(0, totalServis - cSelesai);

    const total = Math.max(1, totalServis || 1);
    const pct = Math.round((cSelesai / total) * 100);

    const badge = document.getElementById("progressBadge");
    const bar = document.getElementById("progressBar");
    if (badge) badge.textContent = `Selesai ${pct}%`;
    if (bar) bar.style.width = pct + "%";

    const elMenunggu = document.getElementById("cMenunggu");
    const elOnGoing = document.getElementById("cOnGoing");
    const elDone = document.getElementById("cSelesai");

    if (elMenunggu) elMenunggu.textContent = `Menunggu: ${cMen}`;
    if (elDone) elDone.textContent = `Selesai: ${cSelesai}`;

    // On Going dihilangkan dari tampilan
    if (elOnGoing) {
      elOnGoing.textContent = "";
      elOnGoing.style.display = "none";
    }
  }

  function bindTopLayanan(list) {
    const freq = new Map();
    list.forEach((ls) => {
      const name = (ls.layanan?.nama || ls.nama || "").trim();
      const qty = Number(ls.jumlah || 1);
      if (!name) return;
      freq.set(name, (freq.get(name) || 0) + qty);
    });

    const top = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const box = document.getElementById("topLayanan");
    if (!box) return;

    box.innerHTML = top.length
      ? top
          .map(
            ([n, c]) =>
              `<div class="item">
                <span>${n}</span>
                <span class="mini-badge badge bg-primary-subtle text-primary">${c}x</span>
              </div>`
          )
          .join("")
      : `<div class="text-secondary small">Belum ada data layanan.</div>`;
  }

  const badgeMetode = (m) =>
    (m || "").toString().toLowerCase().includes("transfer")
      ? "bg-primary"
      : "bg-secondary";

  const badgeStatus = (s) => {
    const v = (s || "").toString().toLowerCase();
    return v.includes("sudah") || v.includes("paid") || v.includes("lunas")
      ? "bg-success"
      : "bg-warning text-dark";
  };

  function bindLatestTransactions(transaksi) {
    const tb = document.getElementById("trxTbody");
    if (!tb) return;

    if (!Array.isArray(transaksi) || transaksi.length === 0) {
      tb.innerHTML = `<tr><td colspan="4" class="text-secondary small">Belum ada transaksi.</td></tr>`;
      return;
    }

    const sorted = [...transaksi]
      .sort((a, b) => {
        const da = parseDate(a.createdAt) || parseDate(a.created_at) || 0;
        const db = parseDate(b.createdAt) || parseDate(b.created_at) || 0;
        if (da && db) return db - da;
        return (b.id || 0) - (a.id || 0);
      })
      .slice(0, 8);

    tb.innerHTML = sorted
      .map((t) => {
        const servis = t.servis || t.service || {};
        const kendaraan = servis.kendaraan || servis.kendaraanDto || {};
        const nopol =
          kendaraan.noPolisi ||
          kendaraan.no_polisi ||
          t.nopol ||
          "-";

        const metode = (t.jenis || t.jenisPembayaran || "Cash")
          .toString()
          .replace("_", " ");
        const total = fmtRp(Number(t.total || 0));
        const status = t.status || t.statusPembayaran || "Belum Bayar";
        return `<tr>
          <td>${nopol}</td>
          <td><span class="badge ${badgeMetode(metode)}">${metode}</span></td>
          <td>${total}</td>
          <td><span class="badge ${badgeStatus(status)}">${status}</span></td>
        </tr>`;
      })
      .join("");
  }

  (async function start() {
    try {
      const yearEl = document.getElementById("year");
      if (yearEl) yearEl.textContent = new Date().getFullYear();

      const { servis, transaksi } = await fetchAll();
      bindKPI({ servis, transaksi });
      bindLatestTransactions(transaksi);

      const layananServisList = await fetchAllLayananServis(servis);
      bindTopLayanan(layananServisList);
    } catch (e) {
      console.error("Gagal memuat dashboard:", e);
    }
  })();

  function animateInitial() {
    document
      .querySelectorAll("[data-count]")
      .forEach((el) => (el.textContent = "0"));
    document
      .querySelectorAll("[data-currency]")
      .forEach((el) => (el.textContent = "Rp0"));
  }
  animateInitial();
});
