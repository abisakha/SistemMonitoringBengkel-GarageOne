// ====== CONFIG (ADMIN) ======
// Selalu lewat clientapp (9002) -> /admin/api/komponen -> WebClient ke serverapp (9001)
const API_ROOT = "";
const API_BASE = `${API_ROOT}/admin/api/komponen`;

// (opsional) kalau pakai CSRF Spring Security di clientapp
function getCsrf() {
  const h = document.querySelector('meta[name="_csrf"]')?.content;
  const n = document.querySelector('meta[name="_csrf_header"]')?.content;
  return h && n ? { header: n, token: h } : null;
}

// ====== STATE & DOM ======
let data = [];

const ID = (s) => document.getElementById(s);
const tableBody   = ID("tableBody");
const pager       = ID("pager");
const entriesInfo = ID("entriesInfo");
const tableSearch = ID("tableSearch");
const sortSelect  = ID("sortSelect");
const PAGE_SIZE   = 8;
let currentPage   = 1;

const fmtRp = (n) =>
  (n || 0).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });

// ====== GENERIC FETCH (selalu include cookie) ======
async function fetchJson(url, opts = {}) {
  const res = await fetch(url, { credentials: "include", ...opts });
  if (!res.ok) {
    let txt = "";
    try {
      txt = await res.text();
    } catch {}
    console.error("API error", res.status, txt);
    throw new Error(txt || `HTTP ${res.status}`);
  }
  try {
    return await res.json();
  } catch {
    return null;
  }
}

// ====== API CALLS (form-url-encoded) ======
async function apiList() {
  return await fetchJson(API_BASE);
}

function formBody(obj) {
  return new URLSearchParams(Object.entries(obj)).toString();
}

async function apiCreate({ nama, harga, stock }) {
  const csrf = getCsrf();
  const headers = { "Content-Type": "application/x-www-form-urlencoded" };
  if (csrf) headers[csrf.header] = csrf.token;

  return await fetchJson(API_BASE, {
    method: "POST",
    headers,
    body: formBody({ nama, harga, stock }),
  });
}

async function apiUpdate(id, { nama, harga, stock }) {
  const csrf = getCsrf();
  const headers = { "Content-Type": "application/x-www-form-urlencoded" };
  if (csrf) headers[csrf.header] = csrf.token;

  const payload = {};
  if (nama !== undefined) payload.nama = nama;
  if (harga !== undefined) payload.harga = harga;
  if (stock !== undefined) payload.stock = stock;

  return await fetchJson(`${API_BASE}/${id}`, {
    method: "PUT",
    headers,
    body: formBody(payload),
  });
}

async function apiDelete(id) {
  const csrf = getCsrf();
  const headers = {};
  if (csrf) headers[csrf.header] = csrf.token;

  return await fetchJson(`${API_BASE}/${id}`, {
    method: "DELETE",
    headers,
  });
}

// ====== FILTER & SORT ======
function getFilteredSorted() {
  const q = (tableSearch?.value || "").toLowerCase();

  let rows = data.filter((r) => {
    return (
      (r.nama || "").toLowerCase().includes(q) ||
      (r.harga + "").includes(q) ||
      (r.stock + "").includes(q)
    );
  });

  const s = sortSelect?.value;
  if (s === "nama-asc" || s === "nama-desc") {
    rows.sort(
      (a, b) => a.nama.localeCompare(b.nama) * (s === "nama-asc" ? 1 : -1)
    );
  } else if (s === "harga-asc" || s === "harga-desc") {
    rows.sort(
      (a, b) => (a.harga - b.harga) * (s === "harga-asc" ? 1 : -1)
    );
  } else if (s === "stock-asc" || s === "stock-desc") {
    rows.sort(
      (a, b) => (a.stock - b.stock) * (s === "stock-asc" ? 1 : -1)
    );
  }
  return rows;
}

// ====== RENDER TABLE ======
function renderTable() {
  if (!tableBody) return;

  const rows = getFilteredSorted();
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = totalPages;

  const start = (currentPage - 1) * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, total);
  const slice = rows.slice(start, end);

  tableBody.innerHTML = slice
    .map(
      (r, i) => `
      <tr data-id="${r.id}">
        <td>${start + i + 1}</td>
        <td>${r.nama}</td>
        <td>${fmtRp(r.harga)}</td>
        <td>${r.stock}</td>
        <td>
          <div class="btn-group btn-group-sm table-actions">
            <button class="btn btn-outline-secondary" onclick="onDetail(${r.id})">
              <i class="bi bi-eye"></i>
            </button>
            <button class="btn btn-warning" onclick="onEdit(${r.id})">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-danger" onclick="onDelete(${r.id})">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>`
    )
    .join("");

  if (entriesInfo) {
    entriesInfo.textContent = total
      ? `showing ${start + 1}–${end} of ${total} entries`
      : "showing 0 out of 0 entries";
  }

  if (!pager) return;
  let html = `<li class="page-item ${currentPage === 1 ? "disabled" : ""}">
    <button class="page-link" data-page="${currentPage - 1}">&laquo;</button>
  </li>`;
  for (let p = 1; p <= totalPages; p++) {
    html += `<li class="page-item ${p === currentPage ? "active" : ""}">
      <button class="page-link" data-page="${p}">${p}</button>
    </li>`;
  }
  html += `<li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
    <button class="page-link" data-page="${currentPage + 1}">&raquo;</button>
  </li>`;
  pager.innerHTML = html;
}

// ====== EVENTS ======
const globalSearchEl = document.getElementById("globalSearch");
if (globalSearchEl && tableSearch) {
  globalSearchEl.addEventListener("input", (e) => {
    tableSearch.value = e.target.value;
    currentPage = 1;
    renderTable();
  });
}
if (tableSearch) {
  tableSearch.addEventListener("input", () => {
    currentPage = 1;
    renderTable();
  });
}
if (sortSelect) {
  sortSelect.addEventListener("change", () => {
    currentPage = 1;
    renderTable();
  });
}
if (pager) {
  pager.addEventListener("click", (e) => {
    if (e.target.matches(".page-link")) {
      const p = Number(e.target.getAttribute("data-page"));
      if (!Number.isNaN(p)) {
        currentPage = p;
        renderTable();
      }
    }
  });
}

// ====== DETAIL ======
function onDetail(id) {
  const r = data.find((x) => String(x.id) === String(id));
  if (!r) return;
  alert(
    `Komponen: ${r.nama}\nHarga: ${fmtRp(r.harga)}\nStock: ${r.stock}`
  );
}
window.onDetail = onDetail;

// ====== MODAL ADD/EDIT ======
const komponenModal = new bootstrap.Modal("#komponenModal");
const deleteModal   = new bootstrap.Modal("#deleteModal");
const form          = ID("komponenForm");
const rowId         = ID("rowId");
const modalTitleText = ID("modalTitleText");

const addBtn = document.querySelector('[data-bs-target="#komponenModal"]');
if (addBtn && form) {
  addBtn.addEventListener("click", () => {
    modalTitleText.textContent = "Tambah Komponen";
    rowId.value = "";
    form.reset();
  });
}

function onEdit(id) {
  const r = data.find((x) => String(x.id) === String(id));
  if (!r) return;
  modalTitleText.textContent = "Update Komponen";
  rowId.value = r.id;
  ID("nama").value = r.nama;
  ID("harga").value = r.harga;
  ID("stock").value = r.stock;
  komponenModal.show();
}
window.onEdit = onEdit;

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      nama: ID("nama").value.trim(),
      harga: ID("harga").value || 0,
      stock: ID("stock").value || 0,
    };
    try {
      if (rowId.value) {
        await apiUpdate(rowId.value, payload);
      } else {
        await apiCreate(payload);
      }
      komponenModal.hide();
      await reload();
    } catch (err) {
      alert(err.message || "Gagal menyimpan data");
    }
  });
}

// ====== DELETE ======
let deleteTargetId = null;
function onDelete(id) {
  deleteTargetId = id;
  deleteModal.show();
}
window.onDelete = onDelete;

const confirmDeleteBtn = ID("confirmDelete");
if (confirmDeleteBtn) {
  confirmDeleteBtn.addEventListener("click", async () => {
    if (deleteTargetId != null) {
      try {
        await apiDelete(deleteTargetId);
      } catch (err) {
        alert(err.message || "Gagal menghapus data");
      }
      deleteTargetId = null;
      await reload();
    }
    deleteModal.hide();
  });
}

// ====== INIT ======
async function reload() {
  try {
    data = await apiList();
    currentPage = 1;
    renderTable();
  } catch (err) {
    console.error(err);
    if (tableBody) {
      tableBody.innerHTML =
        '<tr><td colspan="5" class="text-center text-danger py-4">Gagal memuat data</td></tr>';
    }
    if (entriesInfo) entriesInfo.textContent = "showing 0 out of 0 entries";
    if (pager) pager.innerHTML = "";
  }
}
reload();
