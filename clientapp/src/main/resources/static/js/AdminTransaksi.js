// ================= FE ↔ BE CONFIG =================
const API_ROOT = ""; // origin sama, via clientapp (9002)
const API_TRANSAKSI = `${API_ROOT}/admin/api/transaksi`;

// CSRF (jika pakai Spring Security)
function getCsrf() {
  const token  = document.querySelector('meta[name="_csrf"]')?.content;
  const header = document.querySelector('meta[name="_csrf_header"]')?.content;
  return token && header ? { header, token } : null;
}
function withCsrf(headers = {}) {
  const c = getCsrf();
  if (c) headers[c.header] = c.token;
  return headers;
}
const asForm = (obj) =>
  new URLSearchParams(
    Object.entries(obj).filter(
      ([_, v]) => v !== undefined && v !== null && v !== ""
    )
  ).toString();

async function getJSON(url) {
  const r = await fetch(url, { credentials: "include" });
  if (!r.ok) throw new Error((await r.text()) || `HTTP ${r.status}`);
  return r.json();
}
async function putForm(url, body) {
  const r = await fetch(url, {
    method: "PUT",
    headers: withCsrf({ "Content-Type": "application/x-www-form-urlencoded" }),
    body: asForm(body),
    credentials: "include",
  });
  if (!r.ok) throw new Error((await r.text()) || `HTTP ${r.status}`);
  return r.json();
}
async function del(url) {
  const r = await fetch(url, {
    method: "DELETE",
    headers: withCsrf({}),
    credentials: "include",
  });
  if (!r.ok) throw new Error((await r.text()) || `HTTP ${r.status}`);
  return true;
}

/* ================= LOAD DATA =================
   Sekarang ada endpoint list di clientapp:
   GET /admin/api/transaksi  -> gabungan transaksi dari semua servis
*/
async function loadTransactions() {
  const raw = await getJSON(API_TRANSAKSI); // list transaksi dari proxy
  if (!Array.isArray(raw)) return [];

  const items = raw.map((t) => {
    const servis = t.servis || t.service || {};
    const kendaraan =
      servis.kendaraan || servis.kendaraanDto || t.kendaraan || {};
    const nopol =
      kendaraan.noPolisi ||
      kendaraan.no_polisi ||
      t.nopol ||
      "-";

    const metodeRaw = t.jenis || t.jenisPembayaran;
    const statusRaw = t.status || t.statusPembayaran;

    return {
      id: t.id,
      nopol,
      metode: normalizeMetodeForUI(metodeRaw),
      status: normalizeStatusForUI(statusRaw),
      total: Number(t.total || 0),
    };
  });

  return items;
}

/* ============ NORMALIZER (enum ↔ label UI) ============ */
function normalizeMetodeForUI(jenis) {
  const j = (jenis || "").toString().toUpperCase();
  return j === "TRANSFER" ? "Transfer" : "Cash";
}
function normalizeStatusForUI(s) {
  const x = (s || "").toString().toUpperCase();
  return x === "SUDAH_BAYAR" ? "Sudah Bayar" : "Belum Bayar";
}
function toEnumMetode(label) {
  const x = (label || "").toString().toLowerCase();
  return x.includes("transfer") ? "TRANSFER" : "CASH";
}
function toEnumStatus(label) {
  const x = (label || "").toString().toLowerCase();
  return x.includes("sudah") ? "SUDAH_BAYAR" : "BELUM_BAYAR";
}

/* =============== STATE + HELPERS UI =============== */
let data = []; // [{id, nopol, metode, status, total}]
const ID = (s) => document.getElementById(s);
const tableBody = ID("tableBody"),
  tableSearch = ID("tableSearch"),
  statusFilter = ID("statusFilter"),
  sortSelect = ID("sortSelect");
const pager = ID("pager"),
  entriesInfo = ID("entriesInfo");
const PAGE_SIZE = 8;
let currentPage = 1;

const fmtRp = (n) =>
  (n || 0).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });
const badgeStatus = (s) =>
  s === "Sudah Bayar" ? "bg-success" : "bg-warning text-dark";
const badgeMetode = (m) => (m === "Cash" ? "bg-secondary" : "bg-primary");

function getFilteredSorted() {
  const q = (tableSearch.value || "").toLowerCase();
  const f = statusFilter.value;

  let rows = data.filter((r) => {
    const matchQ =
      r.nopol.toLowerCase().includes(q) ||
      r.metode.toLowerCase().includes(q) ||
      (r.total + "").includes(q);
    const matchS = !f || r.status === f;
    return matchQ && matchS;
  });

  const s = sortSelect.value;
  if (s === "nopol-asc" || s === "nopol-desc")
    rows.sort(
      (a, b) =>
        a.nopol.localeCompare(b.nopol) * (s === "nopol-asc" ? 1 : -1)
    );
  else if (s === "total-asc" || s === "total-desc")
    rows.sort(
      (a, b) => (a.total - b.total) * (s === "total-asc" ? 1 : -1)
    );

  return rows;
}

function render() {
  const rows = getFilteredSorted(),
    total = rows.length,
    totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = totalPages;

  const start = (currentPage - 1) * PAGE_SIZE,
    end = Math.min(start + PAGE_SIZE, total);
  const slice = rows.slice(start, end);

  tableBody.innerHTML = slice
    .map(
      (r, i) => `
        <tr data-id="${r.id}">
          <td>${start + i + 1}</td>
          <td>${r.nopol}</td>
          <td><span class="badge ${badgeMetode(r.metode)}">${r.metode}</span></td>
          <td><span class="badge ${badgeStatus(r.status)}">${r.status}</span></td>
          <td>${fmtRp(r.total)}</td>
          <td>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-warning" onclick="onEdit(${r.id})"><i class="bi bi-pencil"></i> Update</button>
              <button class="btn btn-danger" onclick="onDelete(${r.id})"><i class="bi bi-trash"></i> Delete</button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");

  entriesInfo.textContent = total
    ? `showing ${start + 1}–${end} of ${total} entries`
    : "showing 0 out of 0 entries";

  let html = `<li class="page-item ${
    currentPage === 1 ? "disabled" : ""
  }">
                  <button class="page-link" data-page="${
                    currentPage - 1
                  }">&laquo;</button>
                </li>`;
  for (let p = 1; p <= totalPages; p++) {
    html += `<li class="page-item ${
      p === currentPage ? "active" : ""
    }">
                 <button class="page-link" data-page="${p}">${p}</button>
               </li>`;
  }
  html += `<li class="page-item ${
    currentPage === totalPages ? "disabled" : ""
  }">
               <button class="page-link" data-page="${
                 currentPage + 1
               }">&raquo;</button>
             </li>`;
  pager.innerHTML = html;
}

/* ============== Events (search, sort, paging) ============== */
document.getElementById("globalSearch")?.addEventListener("input", (e) => {
  tableSearch.value = e.target.value;
  currentPage = 1;
  render();
});
tableSearch.addEventListener("input", () => {
  currentPage = 1;
  render();
});
statusFilter.addEventListener("change", () => {
  currentPage = 1;
  render();
});
sortSelect.addEventListener("change", () => {
  currentPage = 1;
  render();
});
pager.addEventListener("click", (e) => {
  if (e.target.matches(".page-link")) {
    const p = Number(e.target.getAttribute("data-page"));
    if (!Number.isNaN(p)) {
      currentPage = p;
      render();
    }
  }
});

/* ================== Update / Delete ================== */
const trxModal = new bootstrap.Modal("#trxModal");
const deleteModal = new bootstrap.Modal("#deleteModal");
let deleteTargetId = null;

function onEdit(id) {
  const r = data.find((x) => x.id === id);
  if (!r) return;
  ID("rowId").value = r.id;
  ID("nopol").value = r.nopol;
  ID("metode").value = r.metode;
  ID("status").value = r.status;
  ID("total").value = r.total;
  trxModal.show();
}
window.onEdit = onEdit;

ID("trxForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const transaksiId = Number(ID("rowId").value);

  const payload = {
    total: Number(ID("total").value || 0),
    jenisPembayaran: toEnumMetode(ID("metode").value), // CASH/TRANSFER
    status: toEnumStatus(ID("status").value), // SUDAH_BAYAR/BELUM_BAYAR
  };

  try {
    const updated = await putForm(`${API_TRANSAKSI}/${transaksiId}`, payload);
    const metodeRaw = updated.jenis || updated.jenisPembayaran;
    const statusRaw = updated.status || updated.statusPembayaran;

    data = data.map((d) =>
      d.id === transaksiId
        ? {
            ...d,
            metode: normalizeMetodeForUI(metodeRaw),
            status: normalizeStatusForUI(statusRaw),
            total: updated.total ?? d.total,
          }
        : d
    );
    trxModal.hide();
    render();
  } catch (err) {
    console.error(err);
    alert("Gagal update transaksi: " + (err.message || ""));
  }
});

function onDelete(id) {
  deleteTargetId = id;
  deleteModal.show();
}
window.onDelete = onDelete;

ID("confirmDelete").addEventListener("click", async () => {
  if (deleteTargetId == null) return;
  try {
    await del(`${API_TRANSAKSI}/${deleteTargetId}`);
    data = data.filter((d) => d.id !== deleteTargetId);
    deleteTargetId = null;
    deleteModal.hide();
    render();
  } catch (err) {
    console.error(err);
    alert("Gagal menghapus transaksi: " + (err.message || ""));
  }
});

/* ================== INIT ================== */
(async function start() {
  try {
    data = await loadTransactions();
  } catch (err) {
    console.error("Gagal memuat transaksi:", err);
    data = [];
  }
  render();
})();
