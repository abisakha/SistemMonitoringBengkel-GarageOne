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
@RequestMapping("/admin/api/komponen-servis")
@RequiredArgsConstructor
public class AdminKomponenServisApiController {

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

    // PUT /admin/api/komponen-servis/{id}
    @PutMapping(
            value = "/{komponenServisId}",
            consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE
    )
    public ResponseEntity<?> updateKomponenServis(@PathVariable Integer komponenServisId,
                                                  @RequestParam MultiValueMap<String, String> form,
                                                  HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            Object body = serverApi.put()
                    .uri("/api/komponen-servis/" + komponenServisId)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    // <<< SAMA SEPERTI DI ATAS
                    .body(BodyInserters.fromValue(form))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal update komponen-servis: " + e.getMessage()));
        }
    }

    // DELETE /admin/api/komponen-servis/{id}
    @DeleteMapping("/{komponenServisId}")
    public ResponseEntity<?> deleteKomponenServis(@PathVariable Integer komponenServisId,
                                                  HttpSession session) {
        String jsid;
        try {
            jsid = requireAdminAndJsid(session);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(401).body(Map.of("error", ex.getMessage()));
        }

        try {
            serverApi.delete()
                    .uri("/api/komponen-servis/" + komponenServisId)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();

            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal hapus komponen-servis: " + e.getMessage()));
        }
    }
}
