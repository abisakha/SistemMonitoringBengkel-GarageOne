package com.komdigi.clientapp.controller;

import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin/api")
@RequiredArgsConstructor
public class AdminServisApiController {

    private final WebClient serverApi;

    /* ===== helper role + JSID, sama seperti controller admin lain ===== */
    private boolean isAdmin(HttpSession s) {
        return "ADMIN".equals(String.valueOf(s.getAttribute("role")));
    }

    private String requireAdminAndJsid(HttpSession session) {
        if (!isAdmin(session)) {
            throw new RuntimeException("Unauthorized (bukan ADMIN)");
        }
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null) {
            throw new RuntimeException("Sesi server (JSID) tidak ditemukan");
        }
        return jsid;
    }

    /* ================== SERVIS LIST ================== */

    // GET /admin/api/servis
    @GetMapping("/servis")
    public ResponseEntity<?> getAll(HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            List<Map<String, Object>> list = serverApi.get()
                    .uri("/api/servis")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {})
                    .block();
            return ResponseEntity.ok(list != null ? list : List.of());
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil servis: " + e.getMessage()));
        }
    }

    // GET /admin/api/servis/{id}
    @GetMapping("/servis/{servisId}")
    public ResponseEntity<?> getOne(@PathVariable Integer servisId,
                                    HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object body = serverApi.get()
                    .uri("/api/servis/" + servisId)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil servis: " + e.getMessage()));
        }
    }

    /* ================== CREATE SERVIS ================== */

    // POST /admin/api/servis
    // JS kirim: kendaraanId, tanggalMasuk, status (status nanti bisa di-update lagi)
    @PostMapping(
            value = "/servis",
            consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE
    )
    public ResponseEntity<?> create(@RequestParam MultiValueMap<String, String> formData,
                                    HttpSession session) {

        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            // Serverapp tidak punya POST /api/servis, jadi buat lewat /api/kendaraan/{id}/servis
            String kendaraanIdStr = formData.getFirst("kendaraanId");
            if (kendaraanIdStr == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "kendaraanId wajib diisi"));
            }
            Integer kendaraanId = Integer.valueOf(kendaraanIdStr);

            Object created = serverApi.post()
                    .uri("/api/kendaraan/" + kendaraanId + "/servis")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    // server-side hanya butuh tanggalMasuk, status di-handle nanti
                    .body(BodyInserters.fromValue(formData))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.status(201).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal create servis: " + e.getMessage()));
        }
    }

    /* ================== UPDATE / DELETE SERVIS ================== */

    // PUT /admin/api/servis/{id}
    @PutMapping(
            value = "/servis/{servisId}",
            consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE
    )
    public ResponseEntity<?> update(@PathVariable Integer servisId,
                                    @RequestParam MultiValueMap<String, String> formData,
                                    HttpSession session) {

        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object updated = serverApi.put()
                    .uri("/api/servis/" + servisId)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal update servis: " + e.getMessage()));
        }
    }

    // DELETE /admin/api/servis/{id}
    @DeleteMapping("/servis/{servisId}")
    public ResponseEntity<?> delete(@PathVariable Integer servisId,
                                    HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            serverApi.delete()
                    .uri("/api/servis/" + servisId)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal hapus servis: " + e.getMessage()));
        }
    }

    /* ================== LAYANAN-SERVIS ================== */

    // GET /admin/api/servis/{id}/layanan
    @GetMapping("/servis/{servisId}/layanan")
    public ResponseEntity<?> getLayanan(@PathVariable Integer servisId,
                                        HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object body = serverApi.get()
                    .uri("/api/servis/" + servisId + "/layanan")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil layanan-servis: " + e.getMessage()));
        }
    }

    // POST /admin/api/servis/{id}/layanan
    @PostMapping(
            value = "/servis/{servisId}/layanan",
            consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE
    )
    public ResponseEntity<?> addLayanan(@PathVariable Integer servisId,
                                        @RequestParam MultiValueMap<String, String> formData,
                                        HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object created = serverApi.post()
                    .uri("/api/servis/" + servisId + "/layanan")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.status(201).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal menambah layanan-servis: " + e.getMessage()));
        }
    }

    /* ================== KOMPONEN-SERVIS ================== */

    // GET /admin/api/servis/{id}/komponen
    @GetMapping("/servis/{servisId}/komponen")
    public ResponseEntity<?> getKomponen(@PathVariable Integer servisId,
                                         HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object body = serverApi.get()
                    .uri("/api/servis/" + servisId + "/komponen")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil komponen-servis: " + e.getMessage()));
        }
    }

    // POST /admin/api/servis/{id}/komponen
    @PostMapping(
            value = "/servis/{servisId}/komponen",
            consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE
    )
    public ResponseEntity<?> addKomponen(@PathVariable Integer servisId,
                                         @RequestParam MultiValueMap<String, String> formData,
                                         HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object created = serverApi.post()
                    .uri("/api/servis/" + servisId + "/komponen")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.status(201).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal menambah komponen-servis: " + e.getMessage()));
        }
    }

    /* ================== TRANSAKSI SERVIS ================== */

    // POST /admin/api/servis/{id}/transaksi
    @PostMapping(
            value = "/servis/{servisId}/transaksi",
            consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE
    )
    public ResponseEntity<?> createTransaksi(@PathVariable Integer servisId,
                                             @RequestParam MultiValueMap<String, String> formData,
                                             HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object created = serverApi.post()
                    .uri("/api/servis/" + servisId + "/transaksi")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.status(201).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal membuat transaksi servis: " + e.getMessage()));
        }
    }

    // GET /admin/api/servis/{id}/transaksi
    @GetMapping("/servis/{servisId}/transaksi")
    public ResponseEntity<?> getTransaksi(@PathVariable Integer servisId,
                                          HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object body = serverApi.get()
                    .uri("/api/servis/" + servisId + "/transaksi")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil transaksi servis: " + e.getMessage()));
        }
    }
}
