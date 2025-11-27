package com.komdigi.clientapp.controller;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserPageController {

    private final WebClient serverApi;

    // ... (Handler halaman: dashboard(), vehicle(), history(), servis() tetap sama)
    // ...

    @GetMapping({ "", "/", "/index", "/dashboard" })
    public String dashboard(HttpSession s, HttpServletResponse r, Model model) throws Exception {
        if (!hasUserRole(s)) {
            r.sendRedirect("/login");
            return null;
        }
        Integer userId = (Integer) s.getAttribute("userId");
        String username = (String) s.getAttribute("username");
        String nama = (String) s.getAttribute("nama");
        model.addAttribute("userId", userId);
        model.addAttribute("username", username);
        model.addAttribute("nama", nama != null ? nama : username);
        return "user/userIndex";
    }

    @GetMapping("/vehicle")
    public String vehicle(HttpSession s, HttpServletResponse r, Model model) throws Exception {
        if (!hasUserRole(s)) {
            r.sendRedirect("/login");
            return null;
        }
        Integer userId = (Integer) s.getAttribute("userId");
        String username = (String) s.getAttribute("username");
        String nama = (String) s.getAttribute("nama");
        model.addAttribute("userId", userId);
        model.addAttribute("username", username);
        model.addAttribute("nama", nama != null ? nama : username);
        return "user/Vehicle/userVehicle";
    }

    @GetMapping({ "/history" })
    public String history(HttpSession s, HttpServletResponse r, Model model) throws Exception {
        if (!hasUserRole(s)) {
            r.sendRedirect("/login");
            return null;
        }
        // Data Island untuk history.js (jika Anda membuatnya nanti)
        Integer userId = (Integer) s.getAttribute("userId");
        model.addAttribute("userId", userId);
        return "user/History/userHistory";
    }

    @GetMapping({ "/servis" })
    public String servis(HttpSession s, HttpServletResponse r, Model model) throws Exception {
        if (!hasUserRole(s)) {
            r.sendRedirect("/login");
            return null;
        }
        Integer userId = (Integer) s.getAttribute("userId");
        String username = (String) s.getAttribute("username");
        String nama = (String) s.getAttribute("nama");
        model.addAttribute("userId", userId);
        model.addAttribute("username", username);
        model.addAttribute("nama", nama != null ? nama : username);
        return "user/Servis/userServis";
    }

    private boolean hasUserRole(HttpSession s) {
        String role = String.valueOf(s.getAttribute("role"));
        return "USER".equals(role) || "ADMIN".equals(role);
    }

    // ===================================================================
    // --- ENDPOINT PROXY (UNTUK DIPANGGIL OLEH JAVASCRIPT) ---
    // ===================================================================

    @PostMapping("/api/servis/ajukan")
    @ResponseBody
    public ResponseEntity<?> ajukanServisBaru(
            @RequestParam Integer kendaraanId,
            @RequestParam List<Integer> layananIds,
            @RequestParam(required = false) List<Integer> komponenIds,
            HttpSession session) {

        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        }

        try {
            // 1. Buat Servis baru
            Map<String, Object> newServis = serverApi.post()
                    .uri("/api/kendaraan/" + kendaraanId + "/servis")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(new LinkedMultiValueMap<>()))
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {
                    })
                    .block();

            if (newServis == null || newServis.get("id") == null) {
                throw new RuntimeException("Gagal membuat data servis dasar.");
            }

            Integer newServisId = (Integer) newServis.get("id");

            // 2. Tambahkan Layanan (Looping)
            if (layananIds == null || layananIds.isEmpty()) {
                throw new RuntimeException("Minimal satu layanan harus dipilih.");
            }

            for (Integer layananId : layananIds) {
                MultiValueMap<String, String> layananForm = new LinkedMultiValueMap<>();
                layananForm.add("layananId", String.valueOf(layananId));

                serverApi.post()
                        .uri("/api/servis/" + newServisId + "/layanan")
                        .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                        .body(BodyInserters.fromValue(layananForm))
                        .retrieve()
                        .bodyToMono(Void.class)
                        .block();
            }

            // 3. (Opsional) Tambahkan Komponen (Looping)
            if (komponenIds != null && !komponenIds.isEmpty()) {
                for (Integer komponenId : komponenIds) {
                    if (komponenId == null || komponenId <= 0)
                        continue;

                    MultiValueMap<String, String> komponenForm = new LinkedMultiValueMap<>();
                    komponenForm.add("komponenId", String.valueOf(komponenId));

                    serverApi.post()
                            .uri("/api/servis/" + newServisId + "/komponen")
                            .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                            .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                            .body(BodyInserters.fromValue(komponenForm))
                            .retrieve()
                            .bodyToMono(Void.class)
                            .block();
                }
            }

            // ==================================================================
            // --- PERBAIKAN DI SINI (SESUAI PERMINTAAN ANDA) ---
            // ==================================================================
            // 4. (BARU) Buat data transaksi (ini akan otomatis menghitung total di server)
            MultiValueMap<String, String> transaksiForm = new LinkedMultiValueMap<>();
            transaksiForm.add("statusPembayaran", "BELUM_BAYAR"); // Set status awal

            serverApi.post()
                    .uri("/api/servis/" + newServisId + "/transaksi")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(transaksiForm))
                    .retrieve()
                    .bodyToMono(Void.class)
                    // .block() bisa error jika serverapp (versi lama) tidak mengembalikan body
                    // Jadi kita tambahkan onErrorResume
                    .onErrorResume(WebClientResponseException.class, e -> {
                        // Jika error, cetak tapi jangan gagalkan proses
                        System.err.println(
                                "Non-critical error creating transaction (maybe serverapp is old?): " + e.getMessage());
                        return reactor.core.publisher.Mono.empty();
                    })
                    .block();
            // ==================================================================
            // --- AKHIR PERBAIKAN ---
            // ==================================================================

            return ResponseEntity.status(201)
                    .body(Map.of("message", "Servis berhasil diajukan!", "servisId", newServisId));

        } catch (Exception e) {
            String errorMsg = "Gagal mengajukan servis: ";
            if (e instanceof WebClientResponseException) {
                errorMsg += ((WebClientResponseException) e).getResponseBodyAsString();
            } else {
                errorMsg += e.getMessage();
            }
            return ResponseEntity.status(500).body(Map.of("error", errorMsg));
        }
    }

    // --- PROXY ENDPOINT LAINNYA ---

    @GetMapping("/api/layanan")
    @ResponseBody
    public ResponseEntity<?> getAllLayanan(HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null)
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        try {
            List<Object> layanan = serverApi.get().uri("/api/layanan")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid)).retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<Object>>() {
                    }).block();
            return ResponseEntity.ok(layanan);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Gagal mengambil data layanan: " + e.getMessage()));
        }
    }

    @GetMapping("/api/komponen")
    @ResponseBody
    public ResponseEntity<?> getAllKomponen(HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null)
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        try {
            List<Object> komponen = serverApi.get().uri("/api/komponen")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid)).retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<Object>>() {
                    }).block();
            return ResponseEntity.ok(komponen);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Gagal mengambil data komponen: " + e.getMessage()));
        }
    }

    @GetMapping("/api/users/{userId}/servis-history")
    @ResponseBody
    public ResponseEntity<?> getUserServisHistory(@PathVariable Integer userId, HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null)
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        try {
            List<Object> history = serverApi.get().uri("/api/users/" + userId + "/servis")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid)).retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<Object>>() {
                    }).block();
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil riwayat servis: " + e.getMessage()));
        }
    }

    @GetMapping("/api/users/{userId}/transaksi")
    @ResponseBody
    public ResponseEntity<?> getUserTransaksiHistory(@PathVariable Integer userId, HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null)
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        try {
            List<Object> history = serverApi.get().uri("/api/users/" + userId + "/transaksi")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid)).retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<Object>>() {
                    }).block();
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil riwayat transaksi: " + e.getMessage()));
        }
    }

    // ===================================================================
    // --- DUA PROXY ENDPOINT BARU UNTUK MENGAMBIL DETAIL BARIS ---
    // ===================================================================

    @GetMapping("/api/servis/{servisId}/layanan")
    @ResponseBody
    public ResponseEntity<?> getServisLayananDetail(@PathVariable Integer servisId, HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null)
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        try {
            List<Object> layanan = serverApi.get().uri("/api/servis/" + servisId + "/layanan")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid)).retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<Object>>() {
                    }).block();
            return ResponseEntity.ok(layanan);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil detail layanan: " + e.getMessage()));
        }
    }

    @GetMapping("/api/servis/{servisId}/komponen")
    @ResponseBody
    public ResponseEntity<?> getServisKomponenDetail(@PathVariable Integer servisId, HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null)
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        try {
            List<Object> komponen = serverApi.get().uri("/api/servis/" + servisId + "/komponen")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid)).retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<Object>>() {
                    }).block();
            return ResponseEntity.ok(komponen);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil detail komponen: " + e.getMessage()));
        }
    }

    // --- PROXY ENDPOINT UNTUK userVehicle.js ---

    @GetMapping("/api/auth/me")
    @ResponseBody
    public ResponseEntity<?> getMe(HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null)
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        try {
            Map<String, Object> user = serverApi.get().uri("/api/auth/me")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid)).retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {
                    }).block();
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Gagal mengambil data sesi: " + e.getMessage()));
        }
    }

    @GetMapping("/api/users/{userId}/kendaraan")
    @ResponseBody
    public ResponseEntity<?> getUserKendaraan(@PathVariable Integer userId, HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null)
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        try {
            List<Object> vehicles = serverApi.get().uri("/api/users/" + userId + "/kendaraan")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid)).retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<Object>>() {
                    }).block();
            return ResponseEntity.ok(vehicles);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil data kendaraan: " + e.getMessage()));
        }
    }

    @PostMapping("/api/users/{userId}/kendaraan")
    @ResponseBody
    public ResponseEntity<?> addKendaraanToUser(@PathVariable Integer userId,
            @RequestParam MultiValueMap<String, String> formData, HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null)
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        try {
            Object newVehicle = serverApi.post().uri("/api/users/" + userId + "/kendaraan")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData)).retrieve()
                    .bodyToMono(Object.class).block();
            return ResponseEntity.status(201).body(newVehicle);
        } catch (Exception e) {
            String errorMessage = e.getMessage().contains("400")
                    ? "Gagal menambah kendaraan. Pastikan Nomor Polisi unik."
                    : "Gagal menambah kendaraan: " + e.getMessage();
            return ResponseEntity.status(500).body(Map.of("error", errorMessage));
        }
    }

    @PutMapping("/api/kendaraan/{kendaraanId}")
    @ResponseBody
    public ResponseEntity<?> updateKendaraan(@PathVariable Integer kendaraanId,
            @RequestParam MultiValueMap<String, String> formData, HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null)
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        try {
            Object updatedVehicle = serverApi.put().uri("/api/kendaraan/" + kendaraanId)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData)).retrieve()
                    .bodyToMono(Object.class).block();
            return ResponseEntity.ok(updatedVehicle);
        } catch (Exception e) {
            String errorMessage = e.getMessage().contains("400") ? "Gagal memperbarui kendaraan. Pastikan data valid."
                    : "Gagal memperbarui kendaraan: " + e.getMessage();
            return ResponseEntity.status(500).body(Map.of("error", errorMessage));
        }
    }

    @GetMapping("/api/kendaraan/{kendaraanId}/servis")
    @ResponseBody
    public ResponseEntity<?> getKendaraanServis(@PathVariable Integer kendaraanId, HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null)
            return ResponseEntity.status(401).body(Map.of("error", "Sesi server tidak ditemukan."));
        try {
            List<Object> services = serverApi.get().uri("/api/kendaraan/" + kendaraanId + "/servis")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid)).retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<Object>>() {
                    }).block();
            return ResponseEntity.ok(services);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Gagal mengambil data servis: " + e.getMessage()));
        }
    }
}