
// Selalu lewat proxy clientapp -> /admin/api/...
const API_ROOT = "";  // tetap string kosong, aman

const API_KEND  = API_ROOT + "/admin/api/kendaraan";
const API_USERS = API_ROOT + "/admin/api/users?includeAdmin=false";
const API_U_KEND = function(uid){
    return API_ROOT + "/admin/api/users/" + uid + "/kendaraan";
};


// ========= Helpers =========
const ID = (s) => document.getElementById(s);
const tableBody   = ID("tableBody");
const pager       = ID("pager");
const entriesInfo = ID("entriesInfo");
const tableSearch = ID("tableSearch");
const sortSelect  = ID("sortSelect");
const errorBox    = ID("errorBox");

const PAGE_SIZE = 8;
let currentPage = 1;

const usersMap = new Map(); // userId -> {id, nama, username}
let data = [];              // kendaraan[]

function showError(msg) {
  console.error(msg);
  if (!errorBox) return;
  errorBox.textContent = msg;
  errorBox.classList.remove("d-none");
}
function clearError() {
  if (!errorBox) return;
  errorBox.classList.add("d-none");
  errorBox.textContent = "";
}

// ========== fetch JSON helper ==========
async function fetchJson(url, opts = {}) {
  const res  = await fetch(url, { credentials: "include", ...opts });
  const text = await res.text().catch(() => "");
  let json   = null;
  try { json = text ? JSON.parse(text) : null; } catch {}

  if (!res.ok) {
    const msg = `${res.status} ${res.statusText} — ${text || "No body"}`;
    throw new Error(msg);
  }
  return json;
}

// ========= Users for dropdown =========
async function loadUsers() {
  const arr = await fetchJson(API_USERS);
  const list = Array.isArray(arr)
    ? arr
    : Array.isArray(arr?.data)
      ? arr.data
      : Array.isArray(arr?.content)
        ? arr.content
        : [];

  usersMap.clear();
  list.forEach((u) => {
    const id   = u.id ?? u.user_id ?? u.userId;
    const nama = u.nama ?? u.name ?? u.username;
    if (id == null) return;
    usersMap.set(Number(id), { id: Number(id), nama, username: u.username });
  });

  const sel = ID("user_id");
  if (!sel) return;

  sel.innerHTML =
    `<option value="">- pilih user -</option>` +
    [...usersMap.values()]
      .sort((a, b) => a.nama.localeCompare(b.nama))
      .map((u) => `<option value="${u.id}">${u.nama} (@${u.username})</option>`)
      .join("");
}

// ========= Kendaraan list =========
async function loadKendaraan() {
  const arr = await fetchJson(API_KEND);
  const list = Array.isArray(arr)
    ? arr
    : Array.isArray(arr?.data)
      ? arr.data
      : Array.isArray(arr?.content)
        ? arr.content
        : [];
  return list;
}

// ========= CRUD wrappers =========
function formEncoded(obj) {
  return new URLSearchParams(Object.entries(obj)).toString();
}

async function createKendaraan({ user_id, no_polisi, merk, tipe, tahun }) {
  clearError();
  const res = await fetch(API_KEND, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formEncoded({ user_id, no_polisi, merk, tipe, tahun }),
    credentials: "include",
  });
  const txt = await res.text().catch(() => "");
  if (!res.ok) throw new Error(txt || "Gagal create");
  try { return JSON.parse(txt || "{}"); } catch { return {}; }
}

async function updateKendaraan(id, { user_id, no_polisi, merk, tipe, tahun }) {
  clearError();
  const res = await fetch(`${API_KEND}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formEncoded({ user_id, no_polisi, merk, tipe, tahun }),
    credentials: "include",
  });
  const txt = await res.text().catch(() => "");
  if (!res.ok) throw new Error(txt || "Gagal update");
  try { return JSON.parse(txt || "{}"); } catch { return {}; }
}

async function deleteKendaraan(id) {
  clearError();
  const res = await fetch(`${API_KEND}/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  const txt = await res.text().catch(() => "");
  if (!res.ok) throw new Error(txt || "Gagal delete: " + txt);
}

// ========= Normalize row =========
function normRow(k) {
  const userFromObj =
    (k.user && (k.user.id ?? k.user.user_id ?? k.user.userId)) ?? null;

  return {
    id:         k.id ?? k.kendaraan_id ?? k.kendaraanId,
    user_id:    k.user_id ?? k.userId ?? userFromObj,
    no_polisi:  k.no_polisi ?? k.noPolisi,
    merk:       k.merk,
    tipe:       k.tipe,
    tahun:      Number(k.tahun ?? 0),
    created_at: k.created_at ?? k.createdAt ?? k.created,
  };
}

// ========= Table =========
function getFilteredSorted() {
  const q = (tableSearch?.value || "").toLowerCase();
  const rows = data.map(normRow);

  let filtered = rows.filter((r) => {
    const owner = usersMap.get(Number(r.user_id));
    const ownerName = owner ? `${owner.nama} ${owner.username}` : "";
    const t = [
      ownerName,
      r.no_polisi,
      r.merk,
      r.tipe,
      r.tahun,
      r.created_at,
    ]
      .join(" ")
      .toLowerCase();
    return t.includes(q);
  });

  const s = sortSelect?.value;
  if (s === "pemilik-asc" || s === "pemilik-desc") {
    filtered.sort((a, b) => {
      const A = (usersMap.get(Number(a.user_id))?.nama || "").toLowerCase();
      const B = (usersMap.get(Number(b.user_id))?.nama || "").toLowerCase();
      return A.localeCompare(B) * (s === "pemilik-asc" ? 1 : -1);
    });
  } else if (s === "tahun-asc" || s === "tahun-desc") {
    filtered.sort(
      (a, b) => (a.tahun - b.tahun) * (s === "tahun-asc" ? 1 : -1)
    );
  } else if (s === "created-asc" || s === "created-desc") {
    filtered.sort(
      (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0)
    );
    if (s === "created-desc") filtered.reverse();
  }
  return filtered;
}

function render() {
  if (!tableBody) return;

  const rows = getFilteredSorted();
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = totalPages;

  const start = (currentPage - 1) * PAGE_SIZE;
  const end   = Math.min(start + PAGE_SIZE, total);
  const slice = rows.slice(start, end);

  tableBody.innerHTML = slice
    .map((r, i) => {
      const owner = usersMap.get(Number(r.user_id));
      const ownerText = owner
        ? `${owner.nama} (@${owner.username})`
        : r.user_id
          ? `User #${r.user_id}`
          : "-";
      return `
        <tr>
          <td>${start + i + 1}</td>
          <td>${ownerText}</td>
          <td>${r.no_polisi || "-"}</td>
          <td>${r.merk || "-"}</td>
          <td>${r.tipe || "-"}</td>
          <td>${r.tahun || "-"}</td>
          <td>${r.created_at ? new Date(r.created_at).toLocaleString("id-ID") : "-"}</td>
          <td>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-warning" onclick="onEdit(${r.id})"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-danger" onclick="onDelete(${r.id})"><i class="bi bi-trash"></i></button>
            </div>
          </td>
        </tr>`;
    })
    .join("");

  if (entriesInfo) {
    entriesInfo.textContent = total
      ? `showing ${start + 1}–${end} of ${total} entries`
      : "showing 0 out of 0 entries";
  }

  if (!pager) return;
  let html = `<li class="page-item ${currentPage === 1 ? "disabled" : ""}">
    <button class="page-link" data-p="${currentPage - 1}">&laquo;</button></li>`;
  for (let p = 1; p <= totalPages; p++) {
    html += `<li class="page-item ${p === currentPage ? "active" : ""}">
      <button class="page-link" data-p="${p}">${p}</button></li>`;
  }
  html += `<li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
    <button class="page-link" data-p="${currentPage + 1}">&raquo;</button></li>`;
  pager.innerHTML = html;
}

// ========= Events =========
const globalSearchEl = document.getElementById("globalSearch");
if (globalSearchEl && tableSearch) {
  globalSearchEl.addEventListener("input", (e) => {
    tableSearch.value = e.target.value;
    currentPage = 1;
    render();
  });
}
if (tableSearch) {
  tableSearch.addEventListener("input", () => {
    currentPage = 1;
    render();
  });
}
if (sortSelect) {
  sortSelect.addEventListener("change", () => {
    currentPage = 1;
    render();
  });
}
if (pager) {
  pager.addEventListener("click", (e) => {
    if (e.target.matches(".page-link")) {
      const p = Number(e.target.getAttribute("data-p"));
      if (!Number.isNaN(p)) {
        currentPage = p;
        render();
      }
    }
  });
}

// ========= Modals =========
const kendaraanModal = document.querySelector("#kendaraanModal")
  ? new bootstrap.Modal("#kendaraanModal")
  : null;
const deleteModal = document.querySelector("#deleteModal")
  ? new bootstrap.Modal("#deleteModal")
  : null;
const form = ID("kendaraanForm");
const rowId = ID("rowId");
const modalTitleText = ID("modalTitleText");

const addBtn = document.querySelector('[data-bs-target="#kendaraanModal"]');
if (addBtn && kendaraanModal && form) {
  addBtn.addEventListener("click", async () => {
    modalTitleText.textContent = "Tambah Kendaraan";
    rowId.value = "";
    form.reset();
    clearError();
    if (usersMap.size === 0) {
      try { await loadUsers(); } catch (e) { showError(e.message); }
    }
  });
}

function onEdit(id) {
  try {
    clearError();
    const src = data.map(normRow).find((x) => String(x.id) === String(id));
    if (!src) { showError("Data tidak ditemukan"); return; }
    if (!kendaraanModal) return;

    if (usersMap.size === 0) {
      loadUsers().then(() => fillEdit(src)).catch((e) => showError(e.message));
    } else {
      fillEdit(src);
    }
  } catch (e) {
    showError(e.message);
  }
}
window.onEdit = onEdit;

function fillEdit(src) {
  modalTitleText.textContent = "Update Kendaraan";
  rowId.value = src.id;
  ID("user_id").value   = String(src.user_id || "");
  ID("no_polisi").value = src.no_polisi || "";
  ID("merk").value      = src.merk || "";
  ID("tipe").value      = src.tipe || "";
  ID("tahun").value     = src.tahun || "";
  kendaraanModal.show();
}

let deleteTargetId = null;
function onDelete(id) {
  deleteTargetId = id;
  clearError();
  if (deleteModal) deleteModal.show();
}
window.onDelete = onDelete;

if (deleteModal) {
  ID("confirmDelete").addEventListener("click", async () => {
    try {
      if (deleteTargetId != null) {
        await deleteKendaraan(deleteTargetId);
        deleteTargetId = null;
        await reload();
      }
      deleteModal.hide();
    } catch (e) {
      showError(e.message);
    }
  });
}

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const payload = {
      user_id:   Number(ID("user_id").value),
      no_polisi: ID("no_polisi").value.trim(),
      merk:      ID("merk").value.trim(),
      tipe:      ID("tipe").value.trim(),
      tahun:     Number(ID("tahun").value || 0),
    };
    if (!payload.user_id || !payload.no_polisi || !payload.merk ||
        !payload.tipe || !payload.tahun) {
      showError("Semua field wajib diisi");
      return;
    }

    try {
      if (rowId.value) {
        await updateKendaraan(Number(rowId.value), payload);
      } else {
        await createKendaraan(payload);
      }
      if (kendaraanModal) kendaraanModal.hide();
      await reload();
    } catch (e2) {
      showError(e2.message);
    }
  });
}

// ========= Initial load =========
async function reload() {
  try {
    clearError();
    if (usersMap.size === 0) await loadUsers();
    data = await loadKendaraan();
    currentPage = 1;
    render();
  } catch (e) {
    showError(`Gagal memuat kendaraan: ${e.message}`);
    if (tableBody) {
      tableBody.innerHTML =
        '<tr><td colspan="8" class="text-center text-danger py-4">Gagal memuat data</td></tr>';
    }
    if (entriesInfo) entriesInfo.textContent = "showing 0 out of 0 entries";
    if (pager) pager.innerHTML = "";
  }
}
reload();
