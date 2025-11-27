// Tunggu hingga seluruh dokumen HTML dimuat
document.addEventListener("DOMContentLoaded", function () {
  
  // =================================================================
  // --- PERBAIKAN DI SINI: Menggunakan Arsitektur PROXY ---
  // =================================================================

  // API_ROOT diatur ke string kosong ("")
  // Ini akan membuat fetch() memanggil servernya sendiri (clientapp, port 9002)
  const API_ROOT = "";

  // Endpoint PROXY di UserPageController.java
  const API = {
    userKendaraan: (userId) => `${API_ROOT}/user/api/users/${userId}/kendaraan`,
    kendaraanServis: (kendaraanId) => `${API_ROOT}/user/api/kendaraan/${kendaraanId}/servis`,
  };

  // --- Helper ---
  const fmtRp = (n) =>
    (n || 0).toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    });
    
  /**
   * Fungsi helper untuk memanggil API
   * credentials: 'include' WAJIB agar session cookie (dari 9002) terkirim
   */
  async function fetchWithCredentials(url) {
    try {
      // Panggilan ini sekarang masuk ke port 9002
      const response = await fetch(url, { credentials: "include" }); 
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Error tidak diketahui" }));
        console.error("API Error:", response.status, errorData);
        // Tampilkan error dari server (jika ada)
        const apiError = errorData.error || `API call failed: ${response.status}`;
        throw new Error(apiError);
      }
      return await response.json();
    } catch (error) {
      console.error("Fetch failed:", error);
      throw error;
    }
  }
  // --- Akhir Helper ---

  // Ambil elemen-elemen di halaman
  // (greetingEl tidak diperlukan lagi, sudah di-render oleh Thymeleaf)
  const lastServiceEl = document.getElementById("user-last-service");
  const vehicleListContainer = document.getElementById("vehicle-list-container");
  const vehicleLoadingEl = document.getElementById("vehicle-loading");

  /**
   * Fungsi untuk memformat tanggal YYYY-MM-DD menjadi format Indonesia
   */
  function formatTanggal(tanggalStr) {
    if (!tanggalStr) return "N/A";
    try {
      const date = new Date(tanggalStr + "T00:00:00"); 
      return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch (e) {
      return tanggalStr; // Kembalikan string asli jika format tidak valid
    }
  }

  /**
   * Fungsi utama untuk memuat data dashboard
   */
  async function loadDashboardData() {
    try {
      // 1. Baca userId dari "data island" di HTML
      const dataIslandEl = document.getElementById("user-data-island");
      const userData = JSON.parse(dataIslandEl.textContent);
      const userId = userData.userId;

      if (!userId) {
        throw new Error("(userId tidak ditemukan di data island.)");
      }

      // 2. Ambil daftar kendaraan milik user (memanggil proxy 9002)
      const vehicles = await fetchWithCredentials(
        API.userKendaraan(userId)
      );

      let allServices = [];

      if (!Array.isArray(vehicles)) {
        console.error("Data 'vehicles' bukan array:", vehicles);
        throw new Error("Format data kendaraan tidak terduga.");
      }

      // 3. Ambil riwayat servis untuk SETIAP kendaraan (memanggil proxy 9002)
      const servicePromises = vehicles.map(async (vehicle) => {
        // 'id' adalah nama field dari serverapp model
        const vehicleId = vehicle.id || vehicle.kendaraanId; 
        if (!vehicleId) return vehicle; // Lewati jika tidak ada ID

        const services = await fetchWithCredentials(
          API.kendaraanServis(vehicleId)
        );

        if (Array.isArray(services)) {
          const completedServices = services
            .filter((s) => s.status === "SELESAI" && s.tanggalSSelesai)
            .sort(
              (a, b) =>
                new Date(b.tanggalSelesai) - new Date(a.tanggalSelesai)
            );

          if (completedServices.length > 0) {
            vehicle.lastService = completedServices[0].tanggalSelesai;
          }

          allServices.push(...completedServices);
        }
        return vehicle;
      });

      const vehiclesWithServices = await Promise.all(servicePromises);

      // 4. Cari servis terakhir secara keseluruhan (untuk profil)
      allServices.sort(
        (a, b) => new Date(b.tanggalSelesai) - new Date(a.tanggalSelesai)
      );

      if (allServices.length > 0) {
        lastServiceEl.textContent = `Servis terakhir Anda: ${formatTanggal(
          allServices[0].tanggalSelesai
        )}`;
      } else {
        lastServiceEl.textContent = "Kamu belum pernah melakukan servis.";
      }

      // 5. Tampilkan card kendaraan
      if (vehicleLoadingEl) {
        vehicleLoadingEl.remove(); // Hapus "Memuat data..."
      }

      if (vehiclesWithServices.length === 0) {
        vehicleListContainer.innerHTML =
          '<div class="col-12"><p class="text-secondary">Anda belum mendaftarkan kendaraan.</p></div>';
        return;
      }

      vehicleListContainer.innerHTML = ""; // Bersihkan container

      vehiclesWithServices.forEach((vehicle) => {
        const vehicleId = vehicle.id || vehicle.kendaraanId; 
        const merkTipe =
          `${vehicle.merk || ""} ${vehicle.tipe || ""}`.trim() ||
          "Nama Kendaraan";
        // 'noPolisi' adalah nama field dari serverapp model
        const noPolisi = vehicle.noPolisi || vehicle.no_polisi || "-"; 
        const lastServiceText = vehicle.lastService
          ? `Servis terakhir: ${formatTanggal(vehicle.lastService)}`
          : "Mobil belum pernah diservis";

        const cardHTML = `
          <div class="col-md-6 col-xl-4">
            <div class="card h-100">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="me-3">
                    <i class="bi bi-car-front-fill fs-2"></i>
                  </div>
                  <div>
                    <div class="text-secondary small">${noPolisi}</div>
                    <div class="fs-5 fw-bold">${merkTipe}</div>
                  </div>
                </div>
              </div>
              <a href="/user/vehicle" class="card-footer text-decoration-none d-flex justify-content-between align-items-center">
                <small>${lastServiceText}</small>
                <i class="bi bi-chevron-right"></i>
              </a>
            </div>
          </div>
        `;
        vehicleListContainer.insertAdjacentHTML("beforeend", cardHTML);
      });

    } catch (error) {
      console.error("Gagal total memuat dashboard:", error);
      // Tampilkan error di UI
      lastServiceEl.textContent = "Gagal memuat data servis.";
      if (vehicleLoadingEl) vehicleLoadingEl.remove();
      vehicleListContainer.innerHTML = `<div class="col-12"><p class="text-danger">Gagal memuat data kendaraan. ${error.message}</p></div>`;
    }
  }

  // Jalankan fungsi utama
  loadDashboardData();

});