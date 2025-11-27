// Tunggu hingga seluruh dokumen HTML dimuat
document.addEventListener("DOMContentLoaded", function () {
  
  // =================================================================
  // --- KONFIGURASI API ---
  // =================================================================

  const API_ROOT = ""; // Panggil proxy di server clientapp

  // Endpoint PROXY di UserPageController.java
  const API = {
    userKendaraan: (userId) => `${API_ROOT}/user/api/users/${userId}/kendaraan`,
    getAllLayanan: () => `${API_ROOT}/user/api/layanan`,
    getAllKomponen: () => `${API_ROOT}/user/api/komponen`,
    getServisHistory: (userId) => `${API_ROOT}/user/api/users/${userId}/servis-history`,
    getTransaksiHistory: (userId) => `${API_ROOT}/user/api/users/${userId}/transaksi`,
    ajukanServis: () => `${API_ROOT}/user/api/servis/ajukan`,
    // DIPERBARUI: API baru untuk mengambil detail
    getServisLayanan: (servisId) => `${API_ROOT}/user/api/servis/${servisId}/layanan`,
    getServisKomponen: (servisId) => `${API_ROOT}/user/api/servis/${servisId}/komponen`,
  };

  // --- Variabel Global ---
  let currentUserId = null;
  let dataLayanan = []; // Untuk menyimpan harga layanan
  let dataKomponen = []; // Untuk menyimpan harga komponen
  // DIPERBARUI: Map untuk memperbaiki masalah "N/A"
  let allVehiclesMap = new Map(); 

  // --- Elemen-elemen UI ---
  const historyTableBody = document.getElementById("history-table-body");
  const historyLoadingEl = document.getElementById("history-loading");
  const historyTableFooter = document.getElementById("history-table-footer");
  
  // Elemen Formulir
  const formCard = document.getElementById("form-card");
  const form = document.getElementById("service-form");
  const formErrorMsg = document.getElementById("form-error-message");
  const formSuccessMsg = document.getElementById("form-success-message");
  const submitBtn = document.getElementById("submit-form-btn");
  const cancelBtn = document.getElementById("cancel-form-btn");

  // Dropdowns
  const selectKendaraan = document.getElementById("servis-kendaraan");
  const selectLayanan = document.getElementById("servis-layanan");
  const selectKomponen = document.getElementById("servis-komponen");
  
  // Kalkulasi Harga
  const priceCalculationEl = document.getElementById("price-calculation");
  const totalPriceEl = document.getElementById("total-price");
  const priceBreakdownEl = document.getElementById("price-breakdown");

  // Tombol CTA
  const addServiceCtaCard = document.getElementById("add-service-cta-card");


  // =================================================================
  // --- FUNGSI HELPER ---
  // =================================================================

  /**
   * Fungsi helper untuk memanggil API
   */
  async function fetchWithCredentials(url, options = {}) {
    const defaultOptions = {
      credentials: "include",
      headers: {},
    };
    const fetchOptions = { ...defaultOptions, ...options };

    if (options.body && (options.body instanceof URLSearchParams || options.body instanceof FormData)) {
       if (options.body instanceof URLSearchParams) {
           fetchOptions.headers['Content-Type'] = 'application/x-www-form-urlencoded; charset=UTF-8';
       }
    }
    
    try {
      const response = await fetch(url, fetchOptions);
      const responseData = await response.json().catch(() => ({}));

      if (!response.ok) {
        console.error("API Error:", response.status, responseData);
        const apiError = responseData.error || `Operasi gagal: ${response.status}`;
        throw new Error(apiError);
      }
      return responseData;
    } catch (error) {
      console.error("Fetch failed:", error);
      throw error;
    }
  }

  /**
   * Format Angka ke Rupiah
   */
  const fmtRp = (n) => (n || 0).toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    });

  /**
   * Format Tanggal (YYYY-MM-DD -> 10 Okt 2025)
   */
  function formatTanggal(tanggalStr) {
    if (!tanggalStr) return "N/A";
    try {
      // Pastikan zona waktu konsisten, gunakan UTC untuk menghindari pergeseran tanggal
      const date = new Date(tanggalStr + "T00:00:00Z"); 
      return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: 'UTC'
      });
    } catch (e) {
      return tanggalStr;
    }
  }
  
  /**
   * Fungsi untuk menentukan status (Sesuai Screenshot 125157.png)
   */
  function getStatusButton(servis, transaksi) {
    const servisStatus = servis.status;
    const transaksiStatus = transaksi ? transaksi.status : "BELUM_BAYAR"; 
    const servisId = servis.id;
    const transaksiId = transaksi ? transaksi.id : null;

    // LOGIKA 4: BATAL
    if (servisStatus === 'BATAL') {
      return `<button class="btn btn-sm btn-outline-secondary text-nowrap" disabled>
                <i class="bi bi-x-circle me-1"></i> Batal
              </button>`;
    }
    
    // LOGIKA 3: SELESAI (Tombol Hijau Outline)
    if (servisStatus === 'SELESAI' && transaksiStatus === 'SUDAH_BAYAR') {
      return `<button class="btn btn-sm btn-outline-success text-nowrap" disabled>
                <i class="bi bi-check-circle me-1"></i> Selesai
              </button>`;
    }
    
    // LOGIKA 2: BAYAR (Tombol Merah Outline, bisa diklik)
    if (servisStatus === 'SELESAI' && transaksiStatus === 'BELUM_BAYAR') {
      // Arahkan ke /user/invoice (Anda perlu membuat halaman ini nanti)
      return `<a href="/user/invoice?servisId=${servisId}&transaksiId=${transaksiId}" class="btn btn-sm btn-outline-danger text-nowrap">
                <i class="bi bi-wallet2 me-1"></i> Bayar
              </a>`;
    }

    // LOGIKA 1: TUNGGU (Tombol Kuning Outline)
    if (servisStatus === 'DIPROSES') {
      return `<button class="btn btn-sm btn-outline-warning text-nowrap" disabled>
                <i class="bi bi-hourglass-split me-1"></i> Tunggu
              </button>`;
    }

    // Fallback
    return `<button class="btn btn-sm btn-outline-secondary text-nowrap" disabled>
              ${servisStatus}
            </button>`;
  }

  // =================================================================
  // --- MANAJEMEN FORMULIR ---
  // =================================================================

  function showAddForm() {
    form.reset(); 
    formErrorMsg.classList.add('d-none');
    formSuccessMsg.classList.add('d-none');
    priceCalculationEl.classList.add('d-none');
    addServiceCtaCard.classList.add("d-none");
    formCard.classList.remove("d-none"); 
    form.querySelector("#servis-kendaraan").focus();
    formCard.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  function resetFormAndHide() {
    form.reset();
    formErrorMsg.classList.add('d-none');
    formSuccessMsg.classList.add('d-none');
    priceCalculationEl.classList.add('d-none');
    formCard.classList.add("d-none");
    addServiceCtaCard.classList.remove("d-none");
  }

  /**
   * Menghitung dan menampilkan total harga dari multi-select
   */
  function updatePrice() {
    let hargaLayanan = 0;
    let hargaKomponen = 0;

    const layananIds = Array.from(selectLayanan.selectedOptions).map(opt => opt.value);
    layananIds.forEach(id => {
      const layanan = dataLayanan.find(l => l.id == id);
      if (layanan) {
        hargaLayanan += layanan.harga;
      }
    });

    const komponenIds = Array.from(selectKomponen.selectedOptions).map(opt => opt.value);
    komponenIds.forEach(id => {
      const komponen = dataKomponen.find(k => k.id == id);
      if (komponen) {
        hargaKomponen += komponen.harga;
      }
    });
    
    const total = hargaLayanan + hargaKomponen;

    if (total > 0) {
      totalPriceEl.textContent = fmtRp(total);
      priceBreakdownEl.textContent = `(Layanan: ${fmtRp(hargaLayanan)} + Komponen: ${fmtRp(hargaKomponen)})`;
      priceCalculationEl.classList.remove('d-none');
    } else {
      priceCalculationEl.classList.add('d-none');
    }
  }


  /**
   * Menangani submit formulir (mengirim FormData)
   */
  async function handleSubmit(event) {
    event.preventDefault();
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Mengajukan...';
    formErrorMsg.classList.add('d-none');
    formSuccessMsg.classList.add('d-none');
    
    const formData = new FormData(form);
    
    const layananIds = formData.getAll('layananIds');
    if (layananIds.length === 0) {
        formErrorMsg.textContent = "Anda harus memilih minimal satu layanan.";
        formErrorMsg.classList.remove('d-none');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-send me-2"></i>Ajukan Servis';
        return;
    }

    try {
      const result = await fetchWithCredentials(API.ajukanServis(), {
        method: 'POST',
        body: formData 
      });
      
      formSuccessMsg.textContent = result.message || "Servis berhasil diajukan!";
      formSuccessMsg.classList.remove('d-none');
      form.reset();
      
      // Muat ulang riwayat (termasuk data transaksi baru)
      await loadAllData(currentUserId); 
      
      setTimeout(resetFormAndHide, 3000);

    } catch (error)
    {
      console.error("Gagal submit form:", error);
      formErrorMsg.textContent = error.message;
      formErrorMsg.classList.remove('d-none');
    } finally {
      if (!formSuccessMsg.classList.contains('d-none')) {
        // Biarkan tombol disable
      } else {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-send me-2"></i>Ajukan Servis';
      }
    }
  }

  // =================================================================
  // --- MEMUAT DATA (DROPDOWN & RIWAYAT) ---
  // =================================================================

  /**
   * ==================================================================
   * PERBAIKAN DI SINI (Masalah "N/A"):
   * Memuat kendaraan dan menyimpannya ke Map global
   * ==================================================================
   */
  async function loadKendaraanDropdown(userId) {
    try {
      const vehicles = await fetchWithCredentials(API.userKendaraan(userId));
      selectKendaraan.innerHTML = '<option selected disabled value="">-- Pilih kendaraan Anda --</option>';
      if (Array.isArray(vehicles)) {
        // (FIX "N/A") Simpan ke Map untuk referensi di tabel riwayat
        allVehiclesMap.clear();
        vehicles.forEach(v => {
          allVehiclesMap.set(v.id, v); // Simpan data kendaraan lengkap
          const nama = `${v.merk || ''} ${v.tipe || ''} (${v.noPolisi || 'N/A'})`.trim();
          selectKendaraan.insertAdjacentHTML('beforeend', `<option value="${v.id}">${nama}</option>`);
        });
      }
    } catch (e) {
      selectKendaraan.innerHTML = '<option selected disabled value="">Gagal memuat kendaraan</option>';
    }
  }

  async function loadLayananDropdown() {
    try {
      const layanan = await fetchWithCredentials(API.getAllLayanan());
      dataLayanan = layanan; 
      selectLayanan.innerHTML = ''; 
      if (Array.isArray(layanan)) {
        layanan.forEach(l => {
          const nama = `${l.nama || 'N/A'} (${fmtRp(l.harga)})`;
          selectLayanan.insertAdjacentHTML('beforeend', `<option value="${l.id}">${nama}</option>`);
        });
      } else {
         selectLayanan.innerHTML = '<option disabled>Gagal memuat layanan</option>';
      }
    } catch (e) {
      selectLayanan.innerHTML = '<option disabled>Gagal memuat layanan</option>';
    }
  }

  async function handleCetakInvoice(servisId) {
  try {
    // Ambil data servis dan transaksi
    const [servisList, transaksiList] = await Promise.all([
      fetchWithCredentials(API.getServisHistory(currentUserId)),
      fetchWithCredentials(API.getTransaksiHistory(currentUserId))
    ]);

    const servis = servisList.find(s => s.id === servisId);
    const transaksi = transaksiList.find(t => t.servis?.id === servisId);
    const kendaraan = allVehiclesMap.get(servis.kendaraan?.id);

    const [layanan, komponen] = await Promise.all([
      fetchWithCredentials(API.getServisLayanan(servis.id)),
      fetchWithCredentials(API.getServisKomponen(servis.id))
    ]);

    // Cetak PDF
    cetakInvoice(servis, transaksi, kendaraan, layanan, komponen);

  } catch (error) {
    console.error("Gagal mencetak invoice:", error);
    alert("Gagal mencetak invoice. Silakan coba lagi.");
  }
}

// Tambahkan baris ini ⬇️ tepat di bawah fungsi di atas
window.handleCetakInvoice = handleCetakInvoice;


async function cetakInvoice() {
  // Pastikan jsPDF dan plugin sudah dimuat
  if (!window.jspdf) {
    alert("jsPDF belum dimuat. Pastikan CDN jsPDF sudah ditambahkan.");
    return;
  }
  if (typeof QRCode === "undefined") {
    alert("Library QRCode.js belum dimuat!");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // ====== DATA STATIS (contoh) ======
  const servis = {
    id: "INV-001",
    tanggalMasuk: "2025-11-10",
    tanggalSelesai: "2025-11-11",
    status: "DIPROSES"
  };

  const kendaraan = {
    merk: "Toyota",
    tipe: "Avanza",
    noPolisi: "AB 1234 CD"
  };

  const layanan = [
    { nama: "Servis Rutin", harga: 250000 },
    { nama: "Ganti Oli", harga: 150000 }
  ];

  const komponen = [
    { nama: "Filter Oli", harga: 100000 },
    { nama: "Busi", harga: 250000 }
  ];

  const totalHarga =
    layanan.reduce((a, b) => a + b.harga, 0) +
    komponen.reduce((a, b) => a + b.harga, 0);

  // ====== HEADER ======
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("BENGKEL GARAGE ONE", 20, 20);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Jl. Ahmad Dahlan No. 10, Yogyakarta", 20, 27);
  doc.text("Telp: 0812-3456-7890 | IG: @garageone.id", 20, 32);
  doc.line(20, 35, 190, 35);

  // ====== TITLE ======
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE SERVIS", 105, 45, { align: "center" });
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}`, 20, 52);

  // ====== INFORMASI SERVIS ======
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Informasi Servis", 20, 60);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text([
    `Nomor Invoice : ${servis.id}`,
    `Nama Kendaraan : ${kendaraan.merk} ${kendaraan.tipe}`,
    `No. Polisi     : ${kendaraan.noPolisi}`,
    `Tanggal Masuk  : ${servis.tanggalMasuk}`,
    `Tanggal Selesai: ${servis.tanggalSelesai}`,
    `Status         : ${servis.status}`
  ], 20, 68);

  // ====== TABEL LAYANAN ======
  let y = 110;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Rincian Layanan", 20, y);
  y += 5;

  doc.autoTable({
    startY: y,
    head: [['No', 'Nama Layanan', 'Harga (Rp)']],
    body: layanan.map((l, i) => [i + 1, l.nama, l.harga.toLocaleString("id-ID")]),
    theme: 'striped',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [220, 220, 220] }
  });

  // ====== TABEL KOMPONEN ======
  y = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(12);
  doc.text("Rincian Komponen", 20, y);
  y += 5;
  doc.autoTable({
    startY: y,
    head: [['No', 'Nama Komponen', 'Harga (Rp)']],
    body: komponen.map((k, i) => [i + 1, k.nama, k.harga.toLocaleString("id-ID")]),
    theme: 'striped',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [220, 220, 220] }
  });

  // ====== TOTAL ======
  y = doc.lastAutoTable.finalY + 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(`Total Pembayaran: Rp ${totalHarga.toLocaleString("id-ID")}`, 130, y);

  // ====== QR CODE (tunggu hingga siap) ======
  const qrCanvas = document.createElement("canvas");
  const qrLink = `https://garageone.id/invoice/${servis.id}`;
  new QRCode(qrCanvas, {
    text: qrLink,
    width: 100,
    height: 100
  });

  await new Promise((resolve) => setTimeout(resolve, 400)); // beri waktu QR terbentuk
  try {
    const qrImg = qrCanvas.querySelector("img") || qrCanvas;
    const qrData = qrImg.toDataURL
      ? qrImg.toDataURL("image/png")
      : qrCanvas.toDataURL("image/png");
    doc.addImage(qrData, "PNG", 25, y - 5, 30, 30);
  } catch (err) {
    console.warn("Gagal menambahkan QR:", err);
    doc.text("QR gagal dimuat", 25, y);
  }

  // ====== CATATAN PEMBAYARAN ======
  y += 40;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Silakan melakukan pembayaran melalui transfer ke:", 20, y);
  y += 6;
  doc.text("Bank BCA - 1234567890 a.n Garage One", 20, y);
  y += 6;
  doc.text("Hubungi admin setelah melakukan pembayaran:", 20, y);
  y += 6;
  doc.text("WhatsApp: 0812-3456-7890 (Admin Garage One)", 20, y);

  // ====== FOOTER ======
  doc.setFont("helvetica", "italic");
  doc.text("Terima kasih telah menggunakan layanan kami!", 105, 285, { align: "center" });

  // ====== SIMPAN PDF ======
  doc.save(`Invoice_${servis.id}.pdf`);
}






  async function loadKomponenDropdown() {
    try {
      const komponen = await fetchWithCredentials(API.getAllKomponen());
      dataKomponen = komponen; 
      selectKomponen.innerHTML = ''; 
      if (Array.isArray(komponen)) {
         selectKomponen.insertAdjacentHTML('beforeend', `<option value="0">-- Tidak ada komponen tambahan --</option>`);
        komponen.forEach(k => {
          const nama = `${k.nama || 'N/A'} (${fmtRp(k.harga)})`;
          selectKomponen.insertAdjacentHTML('beforeend', `<option value="${k.id}">${nama}</option>`);
        });
      } else {
           selectKomponen.innerHTML = '<option disabled>Gagal memuat komponen</option>';
      }
    } catch (e) {
      selectKomponen.innerHTML = '<option disabled>Gagal memuat komponen</option>';
    }
  }

  /**
   * ==================================================================
   * DIPERBARUI TOTAL: Fungsi untuk memuat dan merender riwayat
   * Ini sekarang akan memanggil API tambahan untuk setiap baris
   * ==================================================================
   */
  async function renderServisHistory(servisList, transaksiList) {
    if (historyLoadingEl) historyLoadingEl.remove();
    historyTableBody.innerHTML = ""; 

    // 1. Buat Map Transaksi (FIX "Rp 0")
    const transaksiMap = new Map();
    if (Array.isArray(transaksiList)) {
      transaksiList.forEach(t => {
        if (t.servis && t.servis.id) {
          transaksiMap.set(t.servis.id, t);
        }
      });
    }

    if (!Array.isArray(servisList) || servisList.length === 0) {
      historyTableBody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center text-secondary p-4">
            Belum ada riwayat servis.
          </td>
        </tr>`;
      historyTableFooter.innerHTML = '<small class="text-secondary">Menampilkan 0 dari 0 riwayat</small>';
      return;
    }
    
    // Urutkan data
    const sortedServisList = servisList.sort((a, b) => new Date(b.tanggalMasuk) - new Date(a.tanggalMasuk));
    
    // Perbarui footer
    historyTableFooter.innerHTML = `<small class="text-secondary">Menampilkan ${sortedServisList.length} dari ${sortedServisList.length} riwayat</small>`;

    let rowCounter = 1;
    
    // 2. Iterasi daftar servis
    for (const servis of sortedServisList) {
      
      // 3. (FIX "N/A") Ambil data kendaraan dari Map global
      const kendaraan = allVehiclesMap.get(servis.kendaraan?.id); // <-- PERBAIKAN DI SINI
      const namaKendaraan = (kendaraan ? `${kendaraan.merk || ''} ${kendaraan.tipe || ''}` : 'Kendaraan Tidak Dikenal').trim();
      const noPolisi = kendaraan ? (kendaraan.noPolisi || 'N/A') : 'N/A';
      
      // (FIX "Rp 0") Ambil data transaksi
      const transaksi = transaksiMap.get(servis.id); // <-- PERBAIKAN DI SINI
      const totalBiaya = transaksi ? transaksi.total : 0; // <-- PERBAIKAN DI SINI

      // Ambil status
      const statusButtonHTML = getStatusButton(servis, transaksi);

      // 4. (FIX KOLOM) Panggil API untuk detail Layanan & Komponen
      // Kita buat placeholder dulu
      const rowId = `servis-row-${servis.id}`;
      const layananCellId = `layanan-cell-${servis.id}`;
      const komponenCellId = `komponen-cell-${servis.id}`;

      const rowHTML = `
        <tr id="${rowId}">
          <td>${rowCounter++}.</td>
          <td>
            <div class="d-flex align-items-center">
              <i class="bi bi-car-front-fill fs-6 me-3 text-body-emphasis"></i>
              <div>
                <div class="fw-bold">${namaKendaraan}</div>
                <div class="small text-secondary">${noPolisi}</div>
              </div>
            </div>
          </td>
          <td id="${layananCellId}"><small class="text-secondary">Memuat...</small></td>
          <td class="text-nowrap">${formatTanggal(servis.tanggalMasuk)}</td>
          <td id="${komponenCellId}"><small class="text-secondary">Memuat...</small></td>
          <td class="text-nowrap">${formatTanggal(servis.tanggalSelesai)}</td>
          <td class="text-end text-nowrap">${fmtRp(totalBiaya)}</td>
          <td class="text-center">
            <button class="btn btn-success" onclick="handleCetakInvoice(${servis.id})">
              <i class="bi bi-printer"></i> Cetak
            </button>
          </td>
          <td class="text-center">${statusButtonHTML}</td>
        </tr>
      `;
      historyTableBody.insertAdjacentHTML("beforeend", rowHTML);

      // 5. Panggil API detail secara asinkron (N+1)
      // Ini akan mengisi data "Memuat..." setelah tabel di-render
      try {
        const [detailLayanan, detailKomponen] = await Promise.all([
          fetchWithCredentials(API.getServisLayanan(servis.id)),
          fetchWithCredentials(API.getServisKomponen(servis.id))
        ]);

        // Proses nama layanan
        const layananStr = (Array.isArray(detailLayanan) && detailLayanan.length > 0)
          ? detailLayanan.map(item => item.layanan?.nama || 'N/A').join(', ')
          : "-";
        
        // Proses nama komponen
        const komponenStr = (Array.isArray(detailKomponen) && detailKomponen.length > 0)
          ? detailKomponen.map(item => item.komponen?.nama || 'N/A').join(', ')
          : "-";
        
        // Perbarui sel tabel yang tadi "Memuat..."
        document.getElementById(layananCellId).innerHTML = layananStr;
        document.getElementById(komponenCellId).innerHTML = komponenStr;

      } catch (err) {
        console.error(`Gagal memuat detail untuk servis id ${servis.id}:`, err);
        document.getElementById(layananCellId).innerHTML = "<small class='text-danger'>Error</small>";
        document.getElementById(komponenCellId).innerHTML = "<small class'text-danger'>Error</small>";
      }
    }
  }

  
  
  /**
   * ==================================================================
   * DIPERBARUI: Ganti nama fungsi agar lebih jelas
   * ==================================================================
   */
  async function loadAllData(userId) {
     if (historyLoadingEl) {
        historyLoadingEl.classList.remove('d-none');
     } else if (historyTableBody.innerHTML === "") {
        historyTableBody.innerHTML = `
          <tr id="history-loading">
            <td colspan="8" class="text-center text-secondary p-4">
              <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
              Memuat riwayat servis...
            </td>
          </tr>`;
     }
     
     try {
        // Kita panggil API riwayat dulu
        const [servisHistory, transaksiHistory] = await Promise.all([
          fetchWithCredentials(API.getServisHistory(userId)),
          fetchWithCredentials(API.getTransaksiHistory(userId))
        ]);
        
        // Baru panggil fungsi render yang sekarang melakukan N+1 call
        await renderServisHistory(servisHistory, transaksiHistory);

     } catch (error) {
        console.error("Gagal memuat riwayat servis/transaksi:", error);
        if (historyLoadingEl) historyLoadingEl.remove();
        historyTableBody.innerHTML = `
          <tr>
            <td colspan="8" class="text-center text-danger p-4">
              Gagal memuat riwayat: ${error.message}
            </td>
          </tr>`;
     }
  }


  /**
   * Fungsi utama untuk inisialisasi halaman
   */
  async function initializePage() {
    try {
      const dataIslandEl = document.getElementById("user-data-island");
      if (!dataIslandEl) throw new Error("Data Island tidak ditemukan.");
      
      const userData = JSON.parse(dataIslandEl.textContent);
      if (!userData.userId) throw new Error("userId tidak ditemukan di data island.");
      
      currentUserId = userData.userId;

      // ==================================================================
      // PERBAIKAN RACE CONDITION "N/A":
      // Panggil loadKendaraanDropdown DULUAN dan TUNGGU (await)
      // Ini memastikan `allVehiclesMap` siap sebelum `loadAllData` dipanggil.
      // ==================================================================
      await loadKendaraanDropdown(currentUserId);

      // Panggil sisa dropdown dan riwayat secara paralel
      await Promise.all([
        loadLayananDropdown(),
        loadKomponenDropdown(),
        loadAllData(currentUserId) // Sekarang aman memanggil ini
      ]);
      
      // Event Listeners (tidak berubah)
      addServiceCtaCard.addEventListener('click', showAddForm);
      cancelBtn.addEventListener('click', resetFormAndHide);
      form.addEventListener('submit', handleSubmit);
      selectLayanan.addEventListener('change', updatePrice);
      selectKomponen.addEventListener('change', updatePrice);

    } catch (error) {
      console.warn("Gagal inisialisasi halaman:", error.message);
      if (!window.location.pathname.includes('/login')) {
        // Hanya redirect jika kita tidak di halaman login
        window.location.href = '/login?e=' + encodeURIComponent('Sesi Anda tidak valid, silakan login kembali.');
      }
    }
  }

  // --- Jalankan Aplikasi ---
  initializePage();

});