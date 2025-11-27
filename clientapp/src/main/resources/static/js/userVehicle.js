// Tunggu hingga seluruh dokumen HTML dimuat
document.addEventListener("DOMContentLoaded", function () {
  
  // =================================================================
  // --- ARSITEKTUR PROXY ---
  // =================================================================

  const API_ROOT = "";

  // Endpoint PROXY di UserPageController.java
  const API = {
    userKendaraan: (userId) => `${API_ROOT}/user/api/users/${userId}/kendaraan`,
    addKendaraan: (userId) => `${API_ROOT}/user/api/users/${userId}/kendaraan`,
    updateKendaraan: (kendaraanId) => `${API_ROOT}/user/api/kendaraan/${kendaraanId}`,
  };

  // --- Variabel Global ---
  let currentUserId = null;
  let allVehicles = []; // Menyimpan data kendaraan untuk edit
  
  // --- Elemen-elemen UI ---
  const vehicleListContainer = document.getElementById("vehicle-list-container");
  const vehicleLoadingEl = document.getElementById("vehicle-loading");
  
  // Elemen Formulir
  const formCard = document.getElementById("form-card");
  const form = document.getElementById("vehicle-form"); // ID form diubah
  const formTitle = document.getElementById("form-title");
  const submitBtn = document.getElementById("submit-form-btn");
  const cancelBtn = document.getElementById("cancel-form-btn");
  const formErrorMsg = document.getElementById("form-error-message");
  const hiddenKendaraanId = document.getElementById("kendaraanId");

  // Tombol CTA (DIUBAH: Sekarang Card CTA)
  const addVehicleCtaCard = document.getElementById("add-vehicle-cta-card");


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

    if (options.body && options.body instanceof URLSearchParams) {
       fetchOptions.headers['Content-Type'] = 'application/x-www-form-urlencoded; charset=UTF-8';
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
   * Mengisi dropdown tahun dari 2025 s.d. 2010
   */
  function populateYearDropdown() {
    const yearSelect = document.getElementById("tahun");
    if (!yearSelect) return;

    const currentYear = new Date().getFullYear();
    const startYear = 2010;

    yearSelect.innerHTML = '<option value="">Pilih Tahun</option>';

    for (let year = currentYear; year >= startYear; year--) {
      const option = document.createElement("option");
      option.value = year;
      option.textContent = year;
      yearSelect.appendChild(option);
    }
  }


  // =================================================================
  // --- MANAJEMEN FORMULIR (LOGIKA BARU) ---
  // =================================================================

  /**
   * Menampilkan formulir dalam mode "Tambah"
   */
  function showAddForm() {
    form.reset(); 
    formTitle.textContent = "Tambah Kendaraan Baru";
    submitBtn.textContent = "Tambah";
    hiddenKendaraanId.value = ""; 
    
    formErrorMsg.classList.add('d-none');
    
    // Sembunyikan Card CTA, Tampilkan Card Form
    addVehicleCtaCard.classList.add("d-none");
    formCard.classList.remove("d-none"); 
    
    form.querySelector("#merk").focus();
    formCard.scrollIntoView({ behavior: 'smooth', block: 'end' }); // Scroll ke form
  }

  /**
   * Menampilkan formulir dalam mode "Edit"
   */
  function showEditForm(kendaraanId) {
    const vehicle = allVehicles.find(v => v.id == kendaraanId);
    if (!vehicle) {
      console.error("Data kendaraan tidak ditemukan untuk ID:", kendaraanId);
      return;
    }

    // Isi formulir
    form.querySelector("#merk").value = vehicle.merk || '';
    form.querySelector("#tipe").value = vehicle.tipe || '';
    form.querySelector("#noPolisi").value = vehicle.noPolisi || '';
    form.querySelector("#tahun").value = vehicle.tahun || '';
    hiddenKendaraanId.value = vehicle.id;

    // Ubah UI formulir
    formTitle.textContent = "Edit Kendaraan";
    submitBtn.textContent = "Simpan Perubahan";

    formErrorMsg.classList.add('d-none');

    // Sembunyikan Card CTA, Tampilkan Card Form
    addVehicleCtaCard.classList.add("d-none");
    formCard.classList.remove("d-none");

    form.querySelector("#merk").focus();
    formCard.scrollIntoView({ behavior: 'smooth', block: 'end' }); // Scroll ke form
  }

  /**
   * Menyembunyikan dan mereset formulir
   */
  function resetFormAndHide() {
    form.reset();
    hiddenKendaraanId.value = "";
    formErrorMsg.classList.add('d-none');
    
    // Sembunyikan Card Form, Tampilkan Card CTA
    formCard.classList.add("d-none");
    addVehicleCtaCard.classList.remove("d-none");
  }

  /**
   * Menangani submit formulir (bisa Tambah atau Edit)
   */
  async function handleSubmit(event, userId) {
    event.preventDefault();
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Loading...';
    formErrorMsg.classList.add('d-none');

    const formData = new URLSearchParams(new FormData(form));
    const kendaraanId = formData.get('kendaraanId');
    
    try {
      let promise;
      if (kendaraanId) {
        // --- MODE EDIT (PUT) ---
        promise = fetchWithCredentials(API.updateKendaraan(kendaraanId), {
          method: 'PUT',
          body: formData
        });
      } else {
        // --- MODE TAMBAH (POST) ---
        promise = fetchWithCredentials(API.addKendaraan(userId), {
          method: 'POST',
          body: formData
        });
      }

      const result = await promise;
      
      resetFormAndHide(); 
      await loadVehicleData(userId); 

    } catch (error) {
      console.error("Gagal submit form:", error);
      formErrorMsg.textContent = error.message;
      formErrorMsg.classList.remove('d-none');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = hiddenKendaraanId.value ? 'Simpan Perubahan' : 'Tambah';
    }
  }

  // =================================================================
  // --- RENDER DAN MEMUAT DATA ---
  // =================================================================

  /**
   * Merender daftar kendaraan ke HTML
   */
  function renderVehicleList(vehicles) {
    allVehicles = vehicles;
    
    const currentLoadingEl = document.getElementById("vehicle-loading");
    if (currentLoadingEl) {
      currentLoadingEl.remove();
    }
    
    vehicleListContainer.innerHTML = ""; 

    if (vehicles.length === 0) {
      vehicleListContainer.innerHTML = `
        <div class="list-group-item p-3" id="vehicle-loading">
          <p class="text-secondary mb-0">Anda belum mendaftarkan kendaraan.</p>
        </div>`;
      return;
    }

    vehicles.forEach((vehicle) => {
      const vehicleId = vehicle.id || vehicle.kendaraanId;
      const merk = vehicle.merk || "N/A";
      const tipe = vehicle.tipe || "-";
      const noPolisi = vehicle.noPolisi || "N/A";
      const tahun = vehicle.tahun || "N/A";

      const itemHTML = `
        <div class="list-group-item p-3">
          <div class="row align-items-center g-3">
            <div class="col-12 col-md-5 d-flex align-items-center">
              <i class="bi bi-car-front-fill fs-2 me-3 text-body-emphasis"></i>
              <div>
                <div class="fw-bold">${merk}</div>
                <div class="small text-secondary">${tipe}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <small class="d-md-none text-secondary">Nomor Polisi</small>
              <div class="fw-medium">${noPolisi}</div>
            </div>
            <div class="col-6 col-md-2">
              <small class="d-md-none text-secondary">Tahun</small>
              <div class="fw-medium">${tahun}</div>
            </div>
            <div class="col-12 col-md-2 text-md-end">
              <button
                class="btn btn-sm btn-outline-primary w-100 w-md-auto edit-btn"
                data-kendaraan-id="${vehicleId}"
              >
                <i class="bi bi-pencil-square me-1"></i> Edit
              </button>
            </div>
          </div>
        </div>
      `;
      vehicleListContainer.insertAdjacentHTML("beforeend", itemHTML);
    });
  }

  /**
   * Mengambil data kendaraan dari server
   */
  async function loadVehicleData(userId) {
    try {
      const vehicles = await fetchWithCredentials(API.userKendaraan(userId));
      if (Array.isArray(vehicles)) {
        renderVehicleList(vehicles);
      } else {
        throw new Error("Format data kendaraan tidak terduga.");
      }
    } catch (error) {
      console.error("Gagal memuat data kendaraan:", error);
      const currentLoadingEl = document.getElementById("vehicle-loading");
      if (currentLoadingEl) currentLoadingEl.remove();
      vehicleListContainer.innerHTML = `
        <div class="list-group-item p-3" id="vehicle-loading">
          <p class="text-danger mb-0">Gagal memuat data: ${error.message}</p>
        </div>`;
    }
  }

  /**
   * Menangani klik di dalam list (untuk tombol Edit)
   */
  function handleListClick(event) {
    const editButton = event.target.closest('.edit-btn');
    if (editButton) {
      const kendaraanId = editButton.dataset.kendaraanId;
      showEditForm(kendaraanId);
    }
  }

  /**
   * Fungsi utama untuk inisialisasi halaman
   */
  async function initializePage() {
    populateYearDropdown();
    
    try {
      const dataIslandEl = document.getElementById("user-data-island");
      if (!dataIslandEl) {
         throw new Error("Data Island tidak ditemukan. Pastikan Anda login.");
      }
      const userData = JSON.parse(dataIslandEl.textContent);
      
      if (!userData.userId) {
        throw new Error("(userId tidak ditemukan di data island.)");
      }
      
      currentUserId = userData.userId; 

      await loadVehicleData(currentUserId);

      // --- EVENT LISTENERS (LOGIKA BARU) ---
      
      // 1. Klik Card CTA "Tambah"
      addVehicleCtaCard.addEventListener('click', showAddForm);
      
      // 2. Klik Batal
      cancelBtn.addEventListener('click', resetFormAndHide);
      
      // 3. Submit Form (Tambah atau Edit)
      form.addEventListener('submit', (event) => {
        handleSubmit(event, currentUserId);
      });

      // 4. Klik tombol "Edit" di dalam list
      vehicleListContainer.addEventListener('click', handleListClick);

    } catch (error) {
      console.warn("Gagal inisialisasi halaman:", error.message);
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login?e=' + encodeURIComponent('Sesi Anda tidak valid, silakan login kembali.');
      }
    }
  }

  // --- Jalankan Aplikasi ---
  initializePage();

});