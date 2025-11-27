package com.komdigi.clientapp.controller;

import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin/api")
@RequiredArgsConstructor
public class AdminKendaraanApiController {

    private final WebClient serverApi;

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

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> extractList(Object raw) {
        if (raw == null) return List.of();
        if (raw instanceof List) {
            return (List<Map<String, Object>>) raw;
        }
        if (raw instanceof Map<?, ?> m) {
            for (String key : Arrays.asList("data", "content", "items", "users")) {
                Object v = m.get(key);
                if (v instanceof List) {
                    return (List<Map<String, Object>>) v;
                }
            }
        }
        return List.of();
    }

    // =======================
    //  GET /admin/api/kendaraan
    // =======================
    @GetMapping("/kendaraan")
    public ResponseEntity<?> getAllKendaraan(HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object usersRaw = serverApi.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/users")
                            .queryParam("includeAdmin", false)
                            .build())
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            List<Map<String, Object>> users = extractList(usersRaw);
            List<Map<String, Object>> allKendaraan = new ArrayList<>();

            for (Map<String, Object> u : users) {
                Object idObj = u.get("id");
                if (idObj == null) idObj = u.get("userId");
                if (idObj == null) idObj = u.get("user_id");
                if (idObj == null) continue;

                Integer userId = (idObj instanceof Number)
                        ? ((Number) idObj).intValue()
                        : Integer.valueOf(idObj.toString());

                List<Map<String, Object>> kendaraanUser = serverApi.get()
                        .uri("/api/users/" + userId + "/kendaraan")
                        .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                        .retrieve()
                        .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {
                        })
                        .block();

                if (kendaraanUser == null) continue;

                for (Map<String, Object> k : kendaraanUser) {
                    k.put("user_id", userId);
                    k.put("userId", userId);
                    k.put("user", Map.of(
                            "id", userId,
                            "nama", u.getOrDefault("nama", u.getOrDefault("name", u.get("username"))),
                            "username", u.get("username")
                    ));
                    allKendaraan.add(k);
                }
            }

            return ResponseEntity.ok(allKendaraan);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil kendaraan: " + e.getMessage()));
        }
    }

    // =======================
    //  GET /admin/api/users/{userId}/kendaraan
    // =======================
    @GetMapping("/users/{userId}/kendaraan")
    public ResponseEntity<?> getKendaraanByUser(@PathVariable Integer userId,
                                                HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            List<Map<String, Object>> kendaraan = serverApi.get()
                    .uri("/api/users/" + userId + "/kendaraan")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {
                    })
                    .block();

            return ResponseEntity.ok(kendaraan != null ? kendaraan : List.of());

        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil kendaraan user: " + e.getMessage()));
        }
    }

    // =======================
    //  POST /admin/api/kendaraan
    // =======================
    @PostMapping("/kendaraan")
    public ResponseEntity<?> createKendaraan(@RequestParam MultiValueMap<String, String> formData,
                                             HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        // normalisasi nama field: no_polisi -> noPolisi
        String noPolisi = formData.getFirst("no_polisi");
        if (noPolisi == null) {
            noPolisi = formData.getFirst("noPolisi");
        }
        if (noPolisi != null) {
            formData.set("noPolisi", noPolisi);
        }

        try {
            // 1. Coba POST global /api/kendaraan (kalau memang ada di serverapp)
            Object created = serverApi.post()
                    .uri("/api/kendaraan")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.status(201).body(created);

        } catch (WebClientResponseException ex) {
            int code = ex.getStatusCode().value();

            // 2. Kalau 404 atau 405 -> fallback ke /api/users/{id}/kendaraan
            if (code == 404 || code == 405) {
                String userIdStr = formData.getFirst("user_id");
                if (userIdStr == null) userIdStr = formData.getFirst("userId");
                if (userIdStr == null) {
                    return ResponseEntity.status(400)
                            .body(Map.of("error", "user_id wajib diisi untuk fallback"));
                }
                Integer userId = Integer.valueOf(userIdStr);

                // bentuk form khusus utk endpoint user/{id}/kendaraan
                MultiValueMap<String, String> fallback = new LinkedMultiValueMap<>();
                fallback.add("noPolisi", noPolisi);
                fallback.add("merk", formData.getFirst("merk"));
                fallback.add("tipe", formData.getFirst("tipe"));
                fallback.add("tahun", formData.getFirst("tahun"));

                try {
                    Object created = serverApi.post()
                            .uri("/api/users/" + userId + "/kendaraan")
                            .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                            .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                            .body(BodyInserters.fromValue(fallback))
                            .retrieve()
                            .bodyToMono(Object.class)
                            .block();

                    return ResponseEntity.status(201).body(created);
                } catch (Exception e2) {
                    return ResponseEntity.status(500)
                            .body(Map.of("error",
                                    "Fallback create via /api/users/{id}/kendaraan gagal: " + e2.getMessage()));
                }
            }

            // kalau bukan 404/405, lempar error sebenarnya
            return ResponseEntity.status(code)
                    .body(Map.of("error",
                            "Gagal create kendaraan di serverapp: " + ex.getResponseBodyAsString()));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal create kendaraan: " + e.getMessage()));
        }
    }

    // =======================
    //  PUT /admin/api/kendaraan/{id}
    // =======================
    @PutMapping("/kendaraan/{kendaraanId}")
    public ResponseEntity<?> updateKendaraan(@PathVariable Integer kendaraanId,
                                             @RequestParam MultiValueMap<String, String> formData,
                                             HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        // normalisasi no_polisi -> noPolisi untuk serverapp
        String noPolisi = formData.getFirst("no_polisi");
        if (noPolisi != null) {
            formData.set("noPolisi", noPolisi);
        }

        try {
            Object updated = serverApi.put()
                    .uri("/api/kendaraan/" + kendaraanId)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.ok(updated);

        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal update kendaraan: " + e.getMessage()));
        }
    }

    // =======================
    //  DELETE /admin/api/kendaraan/{id}
    // =======================
    @DeleteMapping("/kendaraan/{kendaraanId}")
    public ResponseEntity<?> deleteKendaraan(@PathVariable Integer kendaraanId,
                                             HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            serverApi.delete()
                    .uri("/api/kendaraan/" + kendaraanId)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();

            return ResponseEntity.noContent().build();

        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal hapus kendaraan: " + e.getMessage()));
        }
    }
}
