package com.komdigi.clientapp.controller;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Controller
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminPageController {

    private final WebClient serverApi;

    // ==========================
    //  HELPER ROLE CHECK
    // ==========================
    private boolean isAdmin(HttpSession s) {
        return "ADMIN".equals(String.valueOf(s.getAttribute("role")));
    }

    private String guardOrNull(HttpSession s, HttpServletResponse r) throws Exception {
        if (!isAdmin(s)) {
            r.sendRedirect("/login");
            return null;
        }
        return "ok";
    }

    // ==========================
    //  HALAMAN VIEW
    // ==========================
    @GetMapping({"", "/", "/index", "/dashboard"})
    public String dashboard(HttpSession s, HttpServletResponse r, Model m) throws Exception {
        if (guardOrNull(s, r) == null) return null;
        m.addAttribute("active", "dashboard");
        return "admin/index";
    }

    @GetMapping("/users")
    public String users(HttpSession s, HttpServletResponse r, Model m) throws Exception {
        if (guardOrNull(s, r) == null) return null;
        m.addAttribute("active", "users");
        return "admin/users/user";
    }

    @GetMapping("/kendaraan")
    public String kendaraan(HttpSession s, HttpServletResponse r, Model m) throws Exception {
        if (guardOrNull(s, r) == null) return null;
        m.addAttribute("active", "kendaraan");
        return "admin/kendaraaan/Kendaraaan";
    }

    @GetMapping("/layanan")
    public String layanan(HttpSession s, HttpServletResponse r, Model m) throws Exception {
        if (guardOrNull(s, r) == null) return null;
        m.addAttribute("active", "layanan");
        return "admin/layanans/layanan";
    }

    @GetMapping("/komponen")
    public String komponen(HttpSession s, HttpServletResponse r, Model m) throws Exception {
        if (guardOrNull(s, r) == null) return null;
        m.addAttribute("active", "komponen");
        return "admin/komponens/komponen";
    }

    @GetMapping("/service")
    public String service(HttpSession s, HttpServletResponse r, Model m) throws Exception {
        if (guardOrNull(s, r) == null) return null;
        m.addAttribute("active", "service");
        return "admin/servis/service";
    }

    @GetMapping({"/transaksi"})
    public String transaksi(HttpSession s, HttpServletResponse r, Model m) throws Exception {
        if (guardOrNull(s, r) == null) return null;
        m.addAttribute("active", "transaksi");
        return "admin/transaksis/transaksi";
    }

    
    // ===============================================================
    //  PROXY USERS (dipakai halaman admin/users)
    // ===============================================================

    @GetMapping("/api/users")
    @ResponseBody
    public ResponseEntity<?> getAllUsers(
            @RequestParam(name = "includeAdmin", required = false) Boolean includeAdmin,
            HttpSession session) {

        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null || !isAdmin(session)) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Sesi server tidak ditemukan atau bukan admin."));
        }

        try {
            Object users = serverApi.get()
                    .uri(uriBuilder -> {
                        var b = uriBuilder.path("/api/users");
                        if (includeAdmin != null) {
                            b.queryParam("includeAdmin", includeAdmin);
                        }
                        return b.build();
                    })
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil data users: " + e.getMessage()));
        }
    }

    @GetMapping("/api/users/{id}")
    @ResponseBody
    public ResponseEntity<?> getUserById(@PathVariable Integer id,
                                         HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null || !isAdmin(session)) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Sesi server tidak ditemukan atau bukan admin."));
        }
        try {
            Map<String, Object> user = serverApi.get()
                    .uri("/api/users/" + id)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengambil user: " + e.getMessage()));
        }
    }

    @PostMapping("/api/users")
    @ResponseBody
    public ResponseEntity<?> createUser(@RequestParam MultiValueMap<String, String> formData,
                                        HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null || !isAdmin(session)) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Sesi server tidak ditemukan atau bukan admin."));
        }
        try {
            Object created = serverApi.post()
                    .uri("/api/users")
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.status(201).body(created);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal membuat user: " + e.getMessage()));
        }
    }

    @PutMapping("/api/users/{id}")
    @ResponseBody
    public ResponseEntity<?> updateUser(@PathVariable Integer id,
                                        @RequestParam MultiValueMap<String, String> formData,
                                        HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null || !isAdmin(session)) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Sesi server tidak ditemukan atau bukan admin."));
        }
        try {
            Object updated = serverApi.put()
                    .uri("/api/users/" + id)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromValue(formData))
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();

            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal mengupdate user: " + e.getMessage()));
        }
    }

    @DeleteMapping("/api/users/{id}")
    @ResponseBody
    public ResponseEntity<?> deleteUser(@PathVariable Integer id,
                                        HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid == null || !isAdmin(session)) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Sesi server tidak ditemukan atau bukan admin."));
        }
        try {
            serverApi.delete()
                    .uri("/api/users/" + id)
                    .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();

            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Gagal menghapus user: " + e.getMessage()));
        }
    }



}
