package com.komdigi.clientapp.controller;

import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.ClientResponse;
import org.springframework.web.reactive.function.client.WebClient;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.Objects;

@Controller
@RequiredArgsConstructor
public class AuthController {

    private final WebClient serverApi;

    // ===================== PAGES =====================

    @GetMapping({"/", "/home", "/Home"})
    public String home() {
        return "Home";
    }

    @GetMapping("/login")
    public String loginPage(@RequestParam(value = "e", required = false) String err,
                            @RequestParam(value = "m", required = false) String msg,
                            Model model) {
        if (err != null) model.addAttribute("error", err);
        if (msg != null) model.addAttribute("message", msg);
        return "Login";
    }

    @GetMapping("/register")
    public String registerPage(@RequestParam(value = "e", required = false) String err,
                               Model model) {
        if (err != null) model.addAttribute("error", err);
        return "Register";
    }

    // ===================== ACTIONS =====================

    @PostMapping("/register")
    public String doRegister(@RequestParam String username,
                             @RequestParam String password,
                             @RequestParam(required = false) String nama,
                             @RequestParam(required = false, name = "noHp") String noHp) {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("username", username);
        form.add("password", password);
        if (nama != null) form.add("nama", nama);
        if (noHp != null) form.add("noHp", noHp);

        try {
            Map<String, Object> body = serverApi.post()
                    .uri("/api/auth/register")
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(BodyInserters.fromFormData(form))
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (body != null && body.containsKey("error")) {
                return "redirect:/register?e=" + url(String.valueOf(body.get("error")));
            }
            return "redirect:/login?m=" + url("Registrasi berhasil, silakan login");
        } catch (Exception ex) {
            return "redirect:/register?e=" + url("Gagal registrasi: " + ex.getMessage());
        }
    }

@PostMapping("/login")
public String doLogin(@RequestParam String username,
                      @RequestParam String password,
                      HttpSession session) {
    MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
    form.add("username", username);
    form.add("password", password);

    LoginResult result = serverApi.post()
            .uri("/api/auth/login")
            .contentType(MediaType.APPLICATION_FORM_URLENCODED)
            .body(BodyInserters.fromFormData(form))
            .exchangeToMono(resp -> resp.bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .defaultIfEmpty(Map.of())
                    .map(body -> new LoginResult(resp, body)))
            .block();

    if (result == null) {
        return "redirect:/login?e=" + url("Tidak bisa terhubung ke server");
    }

    @SuppressWarnings("unchecked")
    Map<String, Object> user = (Map<String, Object>) result.body().get("user");
    if (user == null) {
        Object err = result.body().get("error");
        String msg = err == null ? "Login gagal" : String.valueOf(err);
        return "redirect:/login?e=" + url(msg);
    }

    // Ambil cookie JSESSIONID dari serverapp
    String jsid = result.resp().cookies().getFirst("JSESSIONID") != null
            ? Objects.requireNonNull(result.resp().cookies().getFirst("JSESSIONID")).getValue()
            : null;

    // ====== SIMPAN DATA DI SESSION CLIENT APP ======
    Object idObj = user.get("id");
    Integer userId = null;
    if (idObj instanceof Integer i) userId = i;
    else if (idObj instanceof Number n) userId = n.intValue();

    String userNama = (String) user.get("nama");
    String userUsername = (String) user.get("username");

    // BACA role dari server, lalu paksa uppercase
    String rawRole = String.valueOf(user.getOrDefault("role", "USER"));
    String role = rawRole == null ? "USER" : rawRole.toUpperCase(); // <-- DI SINI

    session.setAttribute("userId", userId);
    session.setAttribute("nama", userNama);
    session.setAttribute("username", userUsername);
    session.setAttribute("role", role);       // "ADMIN" atau "USER" PASTI UPPERCASE
    if (jsid != null) {
        session.setAttribute("JSID", jsid);
    }
    // ====== END SIMPAN DATA ======

    // redirect sesuai role dari server
    return "ADMIN".equals(role) ? "redirect:/admin" : "redirect:/user";
}


    @RequestMapping(value = "/logout", method = {RequestMethod.GET, RequestMethod.POST})
    public String logoutAny(HttpSession session) {
        String jsid = (String) session.getAttribute("JSID");
        if (jsid != null) {
            try {
                serverApi.post()
                        .uri("/api/auth/logout")
                        .headers(h -> h.add("Cookie", "JSESSIONID=" + jsid))
                        .retrieve()
                        .toBodilessEntity()
                        .block();
            } catch (Exception ignored) {}
        }
        session.invalidate();
        return "redirect:/home";
    }

    // ===================== Helper =====================
    private static String url(String s) {
        return URLEncoder.encode(s, StandardCharsets.UTF_8);
    }

    private record LoginResult(ClientResponse resp, Map<String, Object> body) {}
}
