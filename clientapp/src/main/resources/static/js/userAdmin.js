// ========= CONFIG =========
// Sekarang pakai PROXY di clientapp (origin sama), bukan langsung ke :9001
// ClientApp (9002) -> /admin/api/users -> WebClient ke serverapp (9001)
const API_ROOT = "";
const API_BASE = `${API_ROOT}/admin/api/users`;
const API_LIST = `${API_BASE}?includeAdmin=true`; // ADMIN + USER

// ========= Helpers & State =========
const ID = (s) => document.getElementById(s);
const tableBody = ID("tableBody"),
  pager = ID("pager"),
  entriesInfo = ID("entriesInfo");
const tableSearch = ID("tableSearch"),
  sortSelect = ID("sortSelect");
const errorBox = ID("errorBox");
const PAGE_SIZE = 8;
let currentPage = 1;
let data = [];

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("d-none");
}
function clearError() {
  errorBox.classList.add("d-none");
  errorBox.textContent = "";
}

// ========= API =========
async function apiGetAll() {
  clearError();
  const r = await fetch(API_LIST, { credentials: "include" }); // include cookie session clientapp
  const txt = await r.text().catch(() => "");
  if (!r.ok) {
    showError(
      `Gagal memuat (${r.status}). ${
        txt || "Periksa endpoint GET /admin/api/users di clientapp/serverapp."
      }`
    );
    throw new Error(txt || `Gagal memuat: ${r.status}`);
  }
  let json;
  try {
    json = JSON.parse(txt || "[]");
  } catch {
    json = [];
  }
  if (Array.isArray(json)) return json;
  if (Array.isArray(json?.content)) return json.content;
  if (Array.isArray(json?.data)) return json.data;
  for (const k of Object.keys(json || {})) {
    if (Array.isArray(json[k])) return json[k];
  }
  return [];
}

async function apiGet(id) {
  clearError();
  const r = await fetch(`${API_BASE}/${id}`, { credentials: "include" });
  const txt = await r.text().catch(() => "");
  if (!r.ok) {
    showError(`Gagal mengambil user (${r.status}). ${txt || ""}`);
    throw new Error(txt || `Gagal mengambil user ${id}`);
  }
  try {
    return JSON.parse(txt || "{}");
  } catch {
    return {};
  }
}

function formEncoded(obj) {
  return new URLSearchParams(Object.entries(obj)).toString();
}

async function apiCreate(p) {
  clearError();
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formEncoded(p),
    credentials: "include",
  });
  const txt = await res.text().catch(() => "");
  if (!res.ok) {
    showError(txt || "Gagal create");
    throw new Error(txt || "Gagal create");
  }
  try {
    return JSON.parse(txt || "{}");
  } catch {
    return {};
  }
}

async function apiUpdate(id, p) {
  clearError();
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formEncoded(p),
    credentials: "include",
  });
  const txt = await res.text().catch(() => "");
  if (!res.ok) {
    showError(txt || "Gagal update");
    throw new Error(txt || "Gagal update");
  }
  try {
    return JSON.parse(txt || "{}");
  } catch {
    return {};
  }
}

async function apiDelete(id) {
  clearError();
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  const txt = await res.text().catch(() => "");
  if (!res.ok) {
    showError(txt || "Gagal delete");
    throw new Error(txt || "Gagal delete");
  }
}

// ========= Normalizer =========
function normalizeUser(u) {
  return {
    id: u.id ?? u.user_id ?? u.userId,
    nama: u.nama ?? u.name,
    username: u.username,
    role: u.role ?? u.roles ?? null,
    no_hp: u.no_hp ?? u.noHp ?? "",
    created_at: u.created_at ?? u.createdAt ?? u.created,
  };
}

// ========= Table =========
function getFilteredSorted() {
  const rows = data.map(normalizeUser);
  const q = (tableSearch.value || "").toLowerCase();
  let filtered = rows.filter((r) => {
    const t = [
      r.nama,
      r.username,
      r.no_hp,
      r.role,
      r.created_at || "",
    ]
      .join(" ")
      .toLowerCase();
    return t.includes(q);
  });
  const s = sortSelect.value;
  if (s === "nama-asc" || s === "nama-desc")
    filtered.sort(
      (a, b) => a.nama.localeCompare(b.nama) * (s === "nama-asc" ? 1 : -1)
    );
  else if (s === "created-asc" || s === "created-desc") {
    filtered.sort(
      (a, b) =>
        new Date(a.created_at || 0) - new Date(b.created_at || 0)
    );
    if (s === "created-desc") filtered.reverse();
  }
  return filtered;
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
        <tr>
          <td>${start + i + 1}</td>
          <td>${r.nama || "-"}</td>
          <td>${r.username || "-"}</td>
          <td><span class="badge text-bg-secondary">${r.role ?? "-"}</span></td>
          <td>${r.no_hp || "-"}</td>
          <td>${
            r.created_at
              ? new Date(r.created_at).toLocaleString("id-ID")
              : "-"
          }</td>
          <td>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-outline-secondary" onclick="onDetail(${
                r.id
              })"><i class="bi bi-eye"></i></button>
              <button class="btn btn-warning" onclick="onEdit(${
                r.id
              })"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-danger" onclick="onDelete(${
                r.id
              })"><i class="bi bi-trash"></i></button>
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
        <button class="page-link" data-p="${currentPage - 1}">&laquo;</button></li>`;
  for (let p = 1; p <= totalPages; p++) {
    html += `<li class="page-item ${p === currentPage ? "active" : ""}">
          <button class="page-link" data-p="${p}">${p}</button></li>`;
  }
  html += `<li class="page-item ${
    currentPage === totalPages ? "disabled" : ""
  }">
        <button class="page-link" data-p="${currentPage + 1}">&raquo;</button></li>`;
  pager.innerHTML = html;
}

// ========= Events =========
const globalSearchEl = document.getElementById("globalSearch");
if (globalSearchEl) {
  globalSearchEl.addEventListener("input", (e) => {
    tableSearch.value = e.target.value;
    currentPage = 1;
    render();
  });
}
tableSearch.addEventListener("input", () => {
  currentPage = 1;
  render();
});
sortSelect.addEventListener("change", () => {
  currentPage = 1;
  render();
});
pager.addEventListener("click", (e) => {
  if (e.target.matches(".page-link")) {
    const p = Number(e.target.getAttribute("data-p"));
    if (!Number.isNaN(p)) {
      currentPage = p;
      render();
    }
  }
});

// ========= Detail / Edit / Delete =========
async function onDetail(id) {
  try {
    const r = normalizeUser(await apiGet(id));
    alert(
      `Nama: ${r.nama}\nUsername: ${r.username}\nRole: ${
        r.role ?? "-"
      }\nNo HP: ${r.no_hp || "-"}\nDibuat: ${
        r.created_at
          ? new Date(r.created_at).toLocaleString("id-ID")
          : "-"
      }`
    );
  } catch (e) {
    // sudah tampil di errorBox
  }
}
window.onDetail = onDetail;

const userModal = new bootstrap.Modal("#userModal");
const deleteModal = new bootstrap.Modal("#deleteModal");
const form = ID("userForm");
const rowId = ID("rowId");
const modalTitleText = ID("modalTitleText");

document
  .querySelector('[data-bs-target="#userModal"]')
  .addEventListener("click", () => {
    modalTitleText.textContent = "Tambah User";
    rowId.value = "";
    form.reset();
    clearError();
  });

async function onEdit(id) {
  try {
    const r = normalizeUser(await apiGet(id));
    modalTitleText.textContent = "Update User";
    rowId.value = r.id;
    ID("nama").value = r.nama || "";
    ID("username").value = r.username || "";
    ID("no_hp").value = r.no_hp || "";
    ID("password").value = "";
    userModal.show();
  } catch (e) {
    // sudah tampil di errorBox
  }
}
window.onEdit = onEdit;

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nama = ID("nama").value.trim();
  const username = ID("username").value.trim();
  const nohp = ID("no_hp").value.trim();
  const password = ID("password").value.trim();
  if (!nama || !username) {
    showError("Nama & username wajib");
    return;
  }

  try {
    if (rowId.value) {
      const payload = { nama, username };
      if (nohp) {
        payload.no_hp = nohp;
        payload.noHp = nohp;
      }
      if (password) payload.password = password;
      await apiUpdate(Number(rowId.value), payload);
    } else {
      if (!password) {
        showError("Password wajib diisi saat create");
        return;
      }
      const payload = { nama, username, password, role: "USER" };
      if (nohp) {
        payload.no_hp = nohp;
        payload.noHp = nohp;
      }
      await apiCreate(payload);
    }
    userModal.hide();
    await reload();
  } catch (err) {
    // sudah tampil di errorBox
  }
});

let deleteTargetId = null;
function onDelete(id) {
  deleteTargetId = id;
  deleteModal.show();
  clearError();
}
window.onDelete = onDelete;
ID("confirmDelete").addEventListener("click", async () => {
  try {
    if (deleteTargetId != null) {
      await apiDelete(deleteTargetId);
      deleteTargetId = null;
      await reload();
    }
    deleteModal.hide();
  } catch (e) {
    // sudah tampil di errorBox
  }
});

// ========= Initial Load =========
async function reload() {
  try {
    data = await apiGetAll();
    currentPage = 1;
    render();
  } catch (e) {
    tableBody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-4">Gagal memuat data</td></tr>`;
    entriesInfo.textContent = "showing 0 out of 0 entries";
    pager.innerHTML = "";
  }
}
reload();
