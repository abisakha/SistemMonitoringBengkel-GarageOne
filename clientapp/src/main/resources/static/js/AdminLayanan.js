// ====== CONFIG (LEWAT ADMIN PROXY) ======
const API_ROOT = ""; // origin sama: http://localhost:9002
const API_BASE = `${API_ROOT}/admin/api/layanan`;

// ====== Helpers DOM & UI ======
const ID = (s) => document.getElementById(s);
const tableBody = ID("tableBody"),
  pager = ID("pager"),
  entriesInfo = ID("entriesInfo");
const tableSearch = ID("tableSearch"),
  sortSelect = ID("sortSelect");
const PAGE_SIZE = 8;
let currentPage = 1;

const fmtRp = (n) =>
  (n || 0).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });

// ====== STATE ======
let data = []; // akan diisi dari API

// ====== API WRAPPER (SELALU KIRIM COOKIE SESSION) ======
async function apiGetAll() {
  const res = await fetch(API_BASE, { credentials: "include" });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(txt || "Gagal memuat layanan");
  }
  return res.json();
}

async function apiGet(id) {
  const res = await fetch(`${API_BASE}/${id}`, { credentials: "include" });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(txt || "Layanan tidak ditemukan");
  }
  return res.json();
}

function formEncoded(obj) {
  return new URLSearchParams(Object.entries(obj)).toString();
}

async function apiCreate({ nama, harga, durasi }) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formEncoded({ nama, harga, durasi }),
    credentials: "include",
  });
  const txt = await res.text().catch(() => "");
  if (!res.ok) {
    throw new Error(txt || "Gagal membuat layanan");
  }
  try {
    return JSON.parse(txt || "{}");
  } catch {
    return {};
  }
}

async function apiUpdate(id, { nama, harga, durasi }) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formEncoded({ nama, harga, durasi }),
    credentials: "include",
  });
  const txt = await res.text().catch(() => "");
  if (!res.ok) {
    throw new Error(txt || "Gagal memperbarui layanan");
  }
  try {
    return JSON.parse(txt || "{}");
  } catch {
    return {};
  }
}

async function apiDelete(id) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  const txt = await res.text().catch(() => "");
  if (!res.ok) {
    throw new Error(txt || "Gagal menghapus layanan");
  }
}

// ====== TABLE RENDERING ======
function getFilteredSorted() {
  const q = (tableSearch.value || "").toLowerCase();
  let rows = data.filter((r) => {
    const nama = (r.nama || "").toLowerCase();
    const harga = String(r.harga || "");
    const durasi = String(r.durasi || "");
    return (
      nama.includes(q) || harga.includes(q) || durasi.toLowerCase().includes(q)
    );
  });

  const s = sortSelect.value;
  if (s === "nama-asc" || s === "nama-desc") {
    rows.sort(
      (a, b) => a.nama.localeCompare(b.nama) * (s === "nama-asc" ? 1 : -1)
    );
  } else if (s === "harga-asc" || s === "harga-desc") {
    rows.sort(
      (a, b) => (a.harga - b.harga) * (s === "harga-asc" ? 1 : -1)
    );
  } else if (s === "durasi-asc" || s === "durasi-desc") {
    rows.sort(
      (a, b) => (a.durasi - b.durasi) * (s === "durasi-asc" ? 1 : -1)
    );
  }
  return rows;
}

function renderTable() {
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
        <td>${r.durasi} menit</td>
        <td>
          <div class="btn-group btn-group-sm table-actions">
            <button class="btn btn-outline-secondary" onclick="onDetail(${r.id})"><i class="bi bi-eye"></i> Detail</button>
            <button class="btn btn-warning" onclick="onEdit(${r.id})"><i class="bi bi-pencil"></i> Update</button>
            <button class="btn btn-danger" onclick="onDelete(${r.id})"><i class="bi bi-trash"></i> Delete</button>
          </div>
        </td>
      </tr>`
    )
    .join("");

  entriesInfo.textContent = total
    ? `showing ${start + 1}–${end} of ${total} entries`
    : "showing 0 out of 0 entries";

  let html = `<li class="page-item ${
    currentPage === 1 ? "disabled" : ""
  }">
    <button class="page-link" data-page="${currentPage - 1}">&laquo;</button>
  </li>`;
  for (let p = 1; p <= totalPages; p++) {
    html += `<li class="page-item ${p === currentPage ? "active" : ""}">
      <button class="page-link" data-page="${p}">${p}</button>
    </li>`;
  }
  html += `<li class="page-item ${
    currentPage === totalPages ? "disabled" : ""
  }">
    <button class="page-link" data-page="${currentPage + 1}">&raquo;</button>
  </li>`;
  pager.innerHTML = html;
}

// ====== EVENTS ======
const globalSearchEl = document.getElementById("globalSearch");
if (globalSearchEl) {
  globalSearchEl.addEventListener("input", (e) => {
    tableSearch.value = e.target.value;
    currentPage = 1;
    renderTable();
  });
}
tableSearch.addEventListener("input", () => {
  currentPage = 1;
  renderTable();
});
sortSelect.addEventListener("change", () => {
  currentPage = 1;
  renderTable();
});
pager.addEventListener("click", (e) => {
  if (e.target.matches(".page-link")) {
    const p = Number(e.target.getAttribute("data-page"));
    if (!Number.isNaN(p)) {
      currentPage = p;
      renderTable();
    }
  }
});

// ====== DETAIL ======
async function onDetail(id) {
  try {
    const r = await apiGet(id);
    alert(
      `Layanan: ${r.nama}\nHarga: ${fmtRp(r.harga)}\nDurasi: ${r.durasi} menit`
    );
  } catch (err) {
    alert(err.message || "Gagal mengambil detail");
  }
}
window.onDetail = onDetail;

// ====== ADD / EDIT ======
const layananModal = new bootstrap.Modal("#layananModal");
const deleteModal = new bootstrap.Modal("#deleteModal");
const form = ID("layananForm");
const rowId = ID("rowId");
const modalTitleText = ID("modalTitleText");

document
  .querySelector('[data-bs-target="#layananModal"]')
  .addEventListener("click", () => {
    modalTitleText.textContent = "Tambah Layanan";
    rowId.value = "";
    form.reset();
  });

async function onEdit(id) {
  try {
    const r = await apiGet(id);
    modalTitleText.textContent = "Update Layanan";
    rowId.value = r.id;
    ID("nama").value = r.nama;
    ID("harga").value = r.harga;
    ID("durasi").value = r.durasi;
    layananModal.show();
  } catch (err) {
    alert(err.message || "Gagal memuat layanan");
  }
}
window.onEdit = onEdit;

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    nama: ID("nama").value.trim(),
    harga: Number(ID("harga").value || 0),
    durasi: Number(ID("durasi").value || 0),
  };
  if (!payload.nama) {
    alert("Nama tidak boleh kosong");
    return;
  }

  try {
    if (rowId.value) {
      await apiUpdate(Number(rowId.value), payload);
    } else {
      await apiCreate(payload);
    }
    layananModal.hide();
    await reloadData();
  } catch (err) {
    alert(err.message || "Gagal menyimpan data");
  }
});

// ====== DELETE ======
let deleteTargetId = null;
function onDelete(id) {
  deleteTargetId = id;
  deleteModal.show();
}
window.onDelete = onDelete;

ID("confirmDelete").addEventListener("click", async () => {
  try {
    if (deleteTargetId != null) {
      await apiDelete(deleteTargetId);
      deleteTargetId = null;
      await reloadData();
    }
    deleteModal.hide();
  } catch (err) {
    alert(err.message || "Gagal menghapus data");
  }
});

// ====== LOAD INITIAL ======
async function reloadData() {
  try {
    data = await apiGetAll();
    currentPage = 1;
    renderTable();
  } catch (err) {
    console.error(err);
    tableBody.innerHTML =
      '<tr><td colspan="5" class="text-center text-danger py-4">Gagal memuat data</td></tr>';
    entriesInfo.textContent = "showing 0 out of 0 entries";
    pager.innerHTML = "";
  }
}
reloadData();
