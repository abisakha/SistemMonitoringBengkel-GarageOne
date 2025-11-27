// ===================== CONFIG & GLOBAL STATE =====================
document.addEventListener('DOMContentLoaded', () => {
  // Selalu lewat proxy clientapp -> /admin/api/...
  const API_ROOT      = '';
  const API_SERVIS    = `${API_ROOT}/admin/api/servis`;
  const API_LAYANAN   = `${API_ROOT}/admin/api/layanan`;
  const API_KOMPONEN  = `${API_ROOT}/admin/api/komponen`;
  const API_KENDARAAN = `${API_ROOT}/admin/api/kendaraan`;

  // CSRF helper (kalau pakai Spring Security)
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

  // util form-encode: skip value null / undefined / '' supaya aman
  function qs(obj) {
    return new URLSearchParams(
      Object.entries(obj || {}).filter(([_, v]) =>
        v !== undefined && v !== null && v !== ''
      )
    ).toString();
  }

  async function getJSON(url) {
    const r = await fetch(url, { credentials: 'include' });
    if (!r.ok) throw new Error(await r.text().catch(() => r.statusText));
    return r.json();
  }
  async function postForm(url, bodyObj) {
    const r = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: withCsrf({ 'Content-Type': 'application/x-www-form-urlencoded' }),
      body: qs(bodyObj),
    });
    if (!r.ok) throw new Error(await r.text().catch(() => r.statusText));
    return r.json();
  }
  async function putForm(url, bodyObj) {
    const r = await fetch(url, {
      method: 'PUT',
      credentials: 'include',
      headers: withCsrf({ 'Content-Type': 'application/x-www-form-urlencoded' }),
      body: qs(bodyObj),
    });
    if (!r.ok) throw new Error(await r.text().catch(() => r.statusText));
    return r.json();
  }
  async function del(url) {
    const r = await fetch(url, {
      method: 'DELETE',
      credentials: 'include',
      headers: withCsrf({}),
    });
    if (!r.ok) throw new Error(await r.text().catch(() => r.statusText));
    return true;
  }

  // ===================== STATUS HELPER =====================
  // Enum BE: DIPROSSES / SELESAI
  // UI hanya: "On Going" / "Selesai"
  function statusToUi(enumVal) {
    const s = (enumVal || '').toString().toUpperCase();
    if (s === 'SELESAI') return 'Selesai';
    // default untuk DIPROSSES / lain-lain
    return 'On Going';
  }
  function statusToEnum(uiVal) {
    const s = (uiVal || '').toString().toLowerCase();
    if (s.includes('selesai')) return 'SELESAI';
    return 'DIPROSSES';
  }

  const statusToBadge = (uiStatus) => {
    const s = (uiStatus || '').toLowerCase();
    if (s.includes('selesai')) return 'bg-success';
    return 'bg-warning text-dark'; // On Going
  };

  // ===================== FORMATTER & DOM HELPERS =====================
  const ID = (s) => document.getElementById(s);
  const fmtRp = (n) =>
    (n || 0).toLocaleString('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    });
  const fmtDate = (d) =>
    d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID') : '-';

  // ===================== GLOBAL MASTER =====================
  let kendaraanList = [];   // dari /admin/api/kendaraan
  let layananMaster = [];   // dari /admin/api/layanan
  let komponenMaster = [];  // dari /admin/api/komponen

  const apiServisList      = () => getJSON(API_SERVIS);
  const apiServisDetail    = (id) => getJSON(`${API_SERVIS}/${id}`);
  const apiServisCreate    = (kendaraanId, tanggalMasuk, statusEnum) =>
    postForm(API_SERVIS, { kendaraanId, tanggalMasuk, status: statusEnum });
  const apiServisUpdate    = (id, tanggalSelesai, statusEnum) =>
    putForm(`${API_SERVIS}/${id}`, {
      tanggalSelesai: tanggalSelesai || undefined,
      status: statusEnum || undefined,
    });
  const apiServisDelete    = (id) => del(`${API_SERVIS}/${id}`);
  const apiServisLayList   = (id) => getJSON(`${API_SERVIS}/${id}/layanan`);
  const apiServisKomList   = (id) => getJSON(`${API_SERVIS}/${id}/komponen`);
  const apiAddLay          = (id, layananId, jumlah, catatan) =>
    postForm(`${API_SERVIS}/${id}/layanan`, { layananId, jumlah, catatan });
  const apiAddKom          = (id, komponenId, jumlah, catatan) =>
    postForm(`${API_SERVIS}/${id}/komponen`, { komponenId, jumlah, catatan });

  const apiLayananMaster   = () => getJSON(API_LAYANAN);
  const apiKomponenMaster  = () => getJSON(API_KOMPONEN);
  const apiKendaraanMaster = () => getJSON(API_KENDARAAN);

  // ===================== TABLE STATE & FILTER =====================
  const tableBody    = ID('tableBody');
  const entriesInfo  = ID('entriesInfo');
  const pager        = ID('pager');
  const tableSearch  = ID('tableSearch');
  const statusFilter = ID('statusFilter');
  const sortSelect   = ID('sortSelect');
  const PAGE_SIZE    = 8;
  let currentPage    = 1;
  let rowsCache      = []; // cache hasil loadRows()

  const statusFilterGlobal = ID('globalSearch');
  if (statusFilterGlobal) {
    statusFilterGlobal.addEventListener('input', (e) => {
      tableSearch.value = e.target.value;
      currentPage = 1;
      renderTableFrom(getFilteredSorted(rowsCache));
    });
  }

  tableSearch.addEventListener('input', () => {
    currentPage = 1;
    renderTableFrom(getFilteredSorted(rowsCache));
  });
  statusFilter.addEventListener('change', () => {
    currentPage = 1;
    renderTableFrom(getFilteredSorted(rowsCache));
  });
  sortSelect.addEventListener('change', () => {
    currentPage = 1;
    renderTableFrom(getFilteredSorted(rowsCache));
  });
  pager.addEventListener('click', (e) => {
    if (e.target.matches('.page-link')) {
      const p = Number(e.target.getAttribute('data-page'));
      if (!Number.isNaN(p)) {
        currentPage = p;
        renderTableFrom(getFilteredSorted(rowsCache));
      }
    }
  });

  function summarizeBadges(names, max = 2, color = 'bg-primary') {
    const show = names
      .slice(0, max)
      .map((v) => `<span class="badge ${color}">${v}</span>`)
      .join(' ');
    const more =
      names.length > max
        ? ` <span class="small text-secondary">+${names.length - max}</span>`
        : '';
    return show + more;
  }

  // ===================== LOAD ROWS (SERVIS + DETAIL) =====================
  async function loadRows() {
    const list = await apiServisList(); // list raw dari BE

    const rows = await Promise.all(
      (list || []).map(async (s) => {
        const [lay, kom] = await Promise.all([
          apiServisLayList(s.id),
          apiServisKomList(s.id),
        ]);

        const layananItems = (lay || []).map((i) => ({
          name: i.layanan?.nama || '-',
          qty: i.jumlah || 0,
          harga: i.hargaSaatItu || 0,
        }));
        const komponenItems = (kom || []).map((i) => ({
          name: i.komponen?.nama || '-',
          qty: i.jumlah || 0,
          harga: i.hargaSaatItu || 0,
        }));

        const totalLay = layananItems.reduce(
          (a, b) => a + (b.harga || 0) * (b.qty || 0),
          0
        );
        const totalKom = komponenItems.reduce(
          (a, b) => a + (b.harga || 0) * (b.qty || 0),
          0
        );

        // cari nopol dari servis.kendaraan kalau ada
        let nopol =
          s.kendaraan?.noPolisi ||
          s.kendaraan?.no_polisi ||
          s.kendaraan?.nopol ||
          '';

        // kalau belum dapat, coba cocokan lewat master kendaraan (id)
        if (!nopol && (s.kendaraan?.id || s.kendaraanId)) {
          const kid = s.kendaraan?.id || s.kendaraanId;
          const k = (kendaraanList || []).find((kk) => kk.id === kid);
          nopol = k?.no_polisi || k?.noPolisi || '';
        }
        if (!nopol) nopol = '-';

        return {
          id: s.id,
          nopol,
          masuk: s.tanggalMasuk,
          selesai: s.tanggalSelesai,
          status: statusToUi(s.status), // sudah di-convert ke UI
          layananItems,
          komponenItems,
          _totLay: totalLay,
          _totKom: totalKom,
          _cntLay: layananItems.reduce((a, b) => a + (b.qty || 0), 0),
          _cntKom: komponenItems.reduce((a, b) => a + (b.qty || 0), 0),
        };
      })
    );

    return rows;
  }

  function getFilteredSorted(rows) {
    const q = (tableSearch.value || '').toLowerCase();
    const f = statusFilter.value; // "" / "On Going" / "Selesai"

    let filtered = (rows || []).filter((r) => {
      const matchQ =
        (r.nopol || '').toLowerCase().includes(q) ||
        r.layananItems.map((i) => i.name).join(',').toLowerCase().includes(q) ||
        r.komponenItems.map((i) => i.name).join(',').toLowerCase().includes(q);

      const matchS = !f || r.status === f;
      return matchQ && matchS;
    });

    const s = sortSelect.value;
    if (s === 'nama-asc' || s === 'nama-desc') {
      filtered.sort(
        (a, b) => a.nopol.localeCompare(b.nopol) * (s === 'nama-asc' ? 1 : -1)
      );
    } else if (s === 'masuk-asc' || s === 'masuk-desc') {
      filtered.sort((a, b) => {
        const fa = a.masuk || '';
        const fb = b.masuk || '';
        return (fa > fb ? 1 : -1) * (s === 'masuk-asc' ? 1 : -1);
      });
    }

    return filtered;
  }

  function renderTableFrom(rows) {
    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * PAGE_SIZE;
    const end = Math.min(start + PAGE_SIZE, total);
    const slice = rows.slice(start, end);

    tableBody.innerHTML = slice
      .map((r, idx) => {
        const no = start + idx + 1;
        const id = `detail-${r.id}`;
        const totLay = r._totLay;
        const totKom = r._totKom;

        return `
          <tr>
            <td>
              <button class="btn btn-sm btn-outline-secondary" data-bs-toggle="collapse" data-bs-target="#${id}">
                <i class="bi bi-caret-down-fill"></i>
              </button>
            </td>
            <td class="fw-semibold">
              ${r.nopol}
              <div class="small text-secondary">#${no}</div>
            </td>
            <td>
              <div class="small text-secondary">Layanan</div>
              <div class="mb-1">
                ${summarizeBadges(r.layananItems.map((i) => i.name), 2, 'bg-primary')}
              </div>
              <div class="small text-secondary">Komponen</div>
              <div>
                ${summarizeBadges(
                  r.komponenItems.map((i) => i.name),
                  2,
                  'bg-info text-dark'
                )}
              </div>
            </td>
            <td>
              <div class="small text-secondary">Jumlah</div>
              <div class="fw-semibold">${r._cntLay} item</div>
              <div class="small text-secondary">${fmtRp(totLay)}</div>
            </td>
            <td>
              <div class="small text-secondary">Jumlah</div>
              <div class="fw-semibold">${r._cntKom} item</div>
              <div class="small text-secondary">${fmtRp(totKom)}</div>
            </td>
            <td>${fmtDate(r.masuk)}</td>
            <td>
              <span class="badge ${statusToBadge(r.status)}">${r.status}</span>
            </td>
            <td class="text-end">
              <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-secondary" data-bs-toggle="collapse" data-bs-target="#${id}">
                  <i class="bi bi-eye"></i> Detail
                </button>
                <button class="btn btn-warning" onclick="onEdit(${r.id})">
                  <i class="bi bi-pencil"></i> Edit
                </button>
                <button class="btn btn-danger" onclick="onDelete(${r.id})">
                  <i class="bi bi-trash"></i> Delete
                </button>
              </div>
            </td>
          </tr>
          <tr class="collapse bg-body-secondary-subtle" id="${id}">
            <td></td>
            <td colspan="7">
              <div class="p-3">
                <div class="row g-3">
                  <div class="col-md-6">
                    <div class="small text-secondary">Tanggal Masuk</div>
                    <div class="fw-semibold">${fmtDate(r.masuk)}</div>
                  </div>
                  <div class="col-md-6">
                    <div class="small text-secondary">Tanggal Selesai</div>
                    <div class="fw-semibold">${fmtDate(r.selesai)}</div>
                  </div>
                  <div class="col-md-6">
                    <div class="small text-secondary mb-1">Rincian Layanan</div>
                    <ul class="mb-0">
                      ${r.layananItems
                        .map((i) => `<li>${i.qty} × ${i.name}</li>`)
                        .join('')}
                    </ul>
                    <div class="mt-1 small text-secondary">
                      Subtotal: <b>${fmtRp(totLay)}</b>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <div class="small text-secondary mb-1">Rincian Komponen</div>
                    <ul class="mb-0">
                      ${r.komponenItems
                        .map((i) => `<li>${i.qty} × ${i.name}</li>`)
                        .join('')}
                    </ul>
                    <div class="mt-1 small text-secondary">
                      Subtotal: <b>${fmtRp(totKom)}</b>
                    </div>
                  </div>
                  <div class="col-12">
                    <hr class="my-2" />
                    <div class="d-flex justify-content-end">
                      Grand Total:
                      <span class="ms-2 fs-5 fw-bold">${fmtRp(
                        totLay + totKom
                      )}</span>
                    </div>
                  </div>
                </div>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    entriesInfo.textContent = total
      ? `showing ${start + 1}–${end} of ${total} entries`
      : 'showing 0 out of 0 entries';

    let html = `<li class="page-item ${
      currentPage === 1 ? 'disabled' : ''
    }"><button class="page-link" data-page="${currentPage - 1}">&laquo;</button></li>`;
    for (let p = 1; p <= totalPages; p++) {
      html += `<li class="page-item ${
        p === currentPage ? 'active' : ''
      }"><button class="page-link" data-page="${p}">${p}</button></li>`;
    }
    html += `<li class="page-item ${
      currentPage === totalPages ? 'disabled' : ''
    }"><button class="page-link" data-page="${
      currentPage + 1
    }">&raquo;</button></li>`;
    pager.innerHTML = html;
  }

  async function reloadTable() {
    try {
      rowsCache = await loadRows();
      renderTableFrom(getFilteredSorted(rowsCache));
    } catch (e) {
      console.error(e);
      tableBody.innerHTML =
        '<tr><td colspan="8" class="text-center text-danger py-4">Gagal memuat data</td></tr>';
      entriesInfo.textContent = 'showing 0 out of 0 entries';
      pager.innerHTML = '';
    }
  }

  // ===================== MODAL & FORM =====================
  const serviceModal = new bootstrap.Modal('#serviceModal');
  const deleteModal  = new bootstrap.Modal('#deleteModal');

  const form           = ID('serviceForm');
  const rowId          = ID('rowId');
  const modalTitleText = ID('modalTitleText');
  const kendaraanSelect = ID('kendaraanSelect');

  const tblLayananBody    = document.querySelector('#tblLayanan tbody');
  const tblKomponenBody   = document.querySelector('#tblKomponen tbody');
  const totalLayananEl    = ID('totalLayanan');
  const totalKomponenEl   = ID('totalKomponen');
  const grandTotalEl      = ID('grandTotal');

  ID('btnOpenModal').addEventListener('click', () => {
    modalTitleText.textContent = 'Tambah Service';
    resetForm();
    serviceModal.show();
  });

  const optionHtml = (list) =>
    `<option value="">-- pilih --</option>` +
    (list || [])
      .map((x) => `<option value="${x.nama}">${x.nama}</option>`)
      .join('');

  function priceOf(type, name) {
    const src = type === 'layanan' ? layananMaster : komponenMaster;
    return (src || []).find((x) => x.nama === name)?.harga || 0;
  }

  function addRow(tbody, type, preset = { name: '', qty: 1 }) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <select class="form-select form-select-sm sel-name">
          ${optionHtml(type === 'layanan' ? layananMaster : komponenMaster)}
        </select>
      </td>
      <td style="max-width:120px">
        <input type="number" min="1" value="${preset.qty || 1}" class="form-control form-control-sm qty" />
      </td>
      <td class="price fw-semibold">Rp 0</td>
      <td class="sub fw-semibold">Rp 0</td>
      <td class="text-end">
        <button type="button" class="btn btn-sm btn-outline-danger del">
          <i class="bi bi-x-lg"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);

    const sel = tr.querySelector('.sel-name');
    const qty = tr.querySelector('.qty');

    function updatePrices() {
      const name = sel.value;
      const p = priceOf(type, name);
      const q = Math.max(1, Number(qty.value || 1));
      tr.querySelector('.price').textContent = fmtRp(p);
      tr.querySelector('.sub').textContent = fmtRp(q * p);
      qty.value = q;
      calcTotals();
    }

    sel.addEventListener('change', updatePrices);
    qty.addEventListener('input', updatePrices);
    tr.querySelector('.del').addEventListener('click', () => {
      tr.remove();
      calcTotals();
    });

    if (preset.name) {
      sel.value = preset.name;
      qty.value = preset.qty || 1;
    }
    updatePrices();
  }

  function calcTotals() {
    const sum = (tbody, type) =>
      Array.from(tbody.querySelectorAll('tr')).reduce((acc, tr) => {
        const name = tr.querySelector('.sel-name').value;
        const q = Number(tr.querySelector('.qty').value || 1);
        return acc + q * priceOf(type, name);
      }, 0);

    const tL = sum(tblLayananBody, 'layanan');
    const tK = sum(tblKomponenBody, 'komponen');
    totalLayananEl.textContent = fmtRp(tL);
    totalKomponenEl.textContent = fmtRp(tK);
    grandTotalEl.textContent = fmtRp(tL + tK);
  }

  function gatherItems(tbody) {
    return Array.from(tbody.querySelectorAll('tr'))
      .map((tr) => ({
        name: tr.querySelector('.sel-name').value,
        qty: Number(tr.querySelector('.qty').value || 1),
      }))
      .filter((x) => x.name);
  }

  function resetForm() {
    rowId.value = '';
    form.reset();
    ID('status').value = 'On Going';   // default UI
    ID('tanggalMasuk').valueAsDate = new Date();
    ID('tanggalSelesai').value = '';
    if (kendaraanSelect) kendaraanSelect.value = '';
    tblLayananBody.innerHTML = '';
    tblKomponenBody.innerHTML = '';
    addRow(tblLayananBody, 'layanan');
    calcTotals();
  }

  async function onEdit(id) {
    try {
      modalTitleText.textContent = 'Edit Service';
      rowId.value = id;

      const s = await apiServisDetail(id);
      const kId = s.kendaraan?.id ?? s.kendaraanId ?? null;
      if (kId && kendaraanSelect) {
        kendaraanSelect.value = String(kId);
      }

      ID('tanggalMasuk').value = s.tanggalMasuk || '';
      ID('tanggalSelesai').value = s.tanggalSelesai || '';
      ID('status').value = statusToUi(s.status); // convert enum -> UI
      ID('catatan').value = '';

      const lay = await apiServisLayList(id);
      const kom = await apiServisKomList(id);
      tblLayananBody.innerHTML = '';
      tblKomponenBody.innerHTML = '';

      (lay || []).forEach((i) =>
        addRow(tblLayananBody, 'layanan', {
          name: i.layanan?.nama || '',
          qty: i.jumlah || 1,
        })
      );
      (kom || []).forEach((i) =>
        addRow(tblKomponenBody, 'komponen', {
          name: i.komponen?.nama || '',
          qty: i.jumlah || 1,
        })
      );

      if (!lay || lay.length === 0) addRow(tblLayananBody, 'layanan');
      calcTotals();
      serviceModal.show();
    } catch (e) {
      console.error(e);
      alert('Gagal memuat data servis');
    }
  }
  window.onEdit = onEdit;

  ID('btnAddLayanan').onclick = () => addRow(tblLayananBody, 'layanan');
  ID('btnAddKomponen').onclick = () => addRow(tblKomponenBody, 'komponen');

  // submit form (create / update)
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const kendaraanId = kendaraanSelect?.value
      ? Number(kendaraanSelect.value)
      : null;
    const uiStatus = ID('status').value; // "On Going"/"Selesai"
    const statusEnum = statusToEnum(uiStatus); // DIPROSSES/SELESAI
    const tMasuk = ID('tanggalMasuk').value;
    const tSelesai = ID('tanggalSelesai').value;

    if (!kendaraanId) {
      alert('Pilih kendaraan terlebih dahulu');
      return;
    }

    const layItems = gatherItems(tblLayananBody);
    const komItems = gatherItems(tblKomponenBody);
    if (!layItems.length && !komItems.length) {
      alert('Tambahkan minimal 1 layanan atau komponen.');
      return;
    }

    try {
      if (rowId.value) {
        // UPDATE
        const id = Number(rowId.value);

        // update status + tanggal selesai
        await apiServisUpdate(id, tSelesai || null, statusEnum);

        // hapus semua detail lama, lalu insert ulang
        const existingLay = await apiServisLayList(id);
        const existingKom = await apiServisKomList(id);
        await Promise.all(
          (existingLay || []).map((i) =>
            del(`${API_ROOT}/admin/api/layanan-servis/${i.id}`)
          )
        );
        await Promise.all(
          (existingKom || []).map((i) =>
            del(`${API_ROOT}/admin/api/komponen-servis/${i.id}`)
          )
        );

        for (const it of layItems) {
          const m = (layananMaster || []).find((x) => x.nama === it.name);
          if (m) await apiAddLay(id, m.id, it.qty, '');
        }
        for (const it of komItems) {
          const m = (komponenMaster || []).find((x) => x.nama === it.name);
          if (m) await apiAddKom(id, m.id, it.qty, '');
        }
      } else {
        // CREATE
        const created = await apiServisCreate(
          kendaraanId,
          tMasuk,
          statusEnum
        );
        const newId = created.id;

        for (const it of layItems) {
          const m = (layananMaster || []).find((x) => x.nama === it.name);
          if (m) await apiAddLay(newId, m.id, it.qty, '');
        }
        for (const it of komItems) {
          const m = (komponenMaster || []).find((x) => x.nama === it.name);
          if (m) await apiAddKom(newId, m.id, it.qty, '');
        }

        if (tSelesai) {
          await apiServisUpdate(newId, tSelesai, statusEnum);
        }
      }

      serviceModal.hide();
      await reloadTable();
    } catch (err) {
      console.error(err);
      alert('Gagal menyimpan: ' + (err.message || ''));
    }
  });

  // ===================== DELETE SERVIS =====================
  let deleteTargetId = null;
  function onDelete(id) {
    deleteTargetId = id;
    deleteModal.show();
  }
  window.onDelete = onDelete;

  const confirmDeleteBtn = ID('confirmDelete');
  confirmDeleteBtn.addEventListener('click', async () => {
    if (deleteTargetId == null) return;

    const originalHtml = confirmDeleteBtn.innerHTML;
    confirmDeleteBtn.disabled = true;
    confirmDeleteBtn.innerHTML =
      '<span class="spinner-border spinner-border-sm me-2"></span>Menghapus...';

    try {
      // hapus dulu detail, lalu servis
      const [lay, kom] = await Promise.all([
        apiServisLayList(deleteTargetId),
        apiServisKomList(deleteTargetId),
      ]);
      await Promise.all(
        (lay || []).map((i) =>
          del(`${API_ROOT}/admin/api/layanan-servis/${i.id}`)
        )
      );
      await Promise.all(
        (kom || []).map((i) =>
          del(`${API_ROOT}/admin/api/komponen-servis/${i.id}`)
        )
      );
      await apiServisDelete(deleteTargetId);

      deleteTargetId = null;
      deleteModal.hide();
      await reloadTable();
    } catch (e) {
      console.error(e);
      alert('Gagal menghapus: ' + (e.message || ''));
    } finally {
      confirmDeleteBtn.disabled = false;
      confirmDeleteBtn.innerHTML = originalHtml;
    }
  });

  // ===================== INIT (masters + table) =====================
  async function initMasters() {
    try {
      [kendaraanList, layananMaster, komponenMaster] = await Promise.all([
        apiKendaraanMaster(),
        apiLayananMaster(),
        apiKomponenMaster(),
      ]);

      if (kendaraanSelect) {
        kendaraanSelect.innerHTML =
          '<option value="">-- pilih kendaraan --</option>' +
          (kendaraanList || [])
            .map((k) => {
              const nopol = k.no_polisi || k.noPolisi || '';
              const label = [nopol, k.merk, k.tipe]
                .filter(Boolean)
                .join(' · ');
              return `<option value="${k.id}">${label || nopol}</option>`;
            })
            .join('');
      }
    } catch (e) {
      console.error('Gagal memuat master:', e);
    }
  }

  // Sesuaikan tinggi body modal
  function sizeModalBody() {
    const modal = document.getElementById('serviceModal');
    const header = modal.querySelector('.modal-header');
    const footer = modal.querySelector('.modal-footer');
    const body = modal.querySelector('.modal-body');
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const margins = 24;
    const max = Math.max(
      200,
      vh - margins - header.offsetHeight - footer.offsetHeight
    );
    body.style.maxHeight = max + 'px';
    body.style.overflowY = 'auto';
  }
  document
    .getElementById('serviceModal')
    .addEventListener('shown.bs.modal', sizeModalBody);
  window.addEventListener('resize', () => {
    if (document.body.classList.contains('modal-open')) sizeModalBody();
  });

  // start
  (async function start() {
    await initMasters();
    await reloadTable();
  })();
});
