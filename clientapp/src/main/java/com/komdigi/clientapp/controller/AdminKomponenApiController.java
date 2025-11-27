package com.komdigi.clientapp.controller;

import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@RestController
@RequestMapping("/admin/api")
@RequiredArgsConstructor
public class AdminKomponenApiController {

    private final WebClient serverApi;

    // ==== helper cek admin ====
    private boolean isAdmin(HttpSession s) {
        return "ADMIN".equals(String.valueOf(s.getAttribute("role")));
    }

    /** Ambil JSESSIONID serverapp dari session clientapp, sekaligus cek role ADMIN */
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

    // ============================
    //   GET /admin/api/komponen
    // ============================
    @GetMapping("/komponen")
    public ResponseEntity<?> getAll(HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object body = serverApi.get()
                    .uri("/api/komponen")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil komponen: " + e.getMessage()));
        }
    }

    // ============================
    //   POST /admin/api/komponen
    // ============================
    @PostMapping(value = "/komponen",
                 consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public ResponseEntity<?> create(@RequestParam MultiValueMap<String, String> formData,
                                    HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object created = serverApi.post()
                    .uri("/api/komponen")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.status(201).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal create komponen: " + e.getMessage()));
        }
    }

    // ============================
    //   PUT /admin/api/komponen/{id}
    // ============================
    @PutMapping(value = "/komponen/{id}",
                consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public ResponseEntity<?> update(@PathVariable Integer id,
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
                    .uri("/api/komponen/" + id)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal update komponen: " + e.getMessage()));
        }
    }

    // ============================
    //   DELETE /admin/api/komponen/{id}
    // ============================
    @DeleteMapping("/komponen/{id}")
    public ResponseEntity<?> delete(@PathVariable Integer id,
                                    HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            serverApi.delete()
                    .uri("/api/komponen/" + id)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();

            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal hapus komponen: " + e.getMessage()));
        }
    }
}
