package com.komdigi.serverapp.controller;

import com.komdigi.serverapp.model.Layanan;
import com.komdigi.serverapp.service.LayananService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/layanan")
public class LayananController {

    @Autowired
    private LayananService layananService;

    @GetMapping
    public ResponseEntity<?> getAllLayanan() {
        try {
            List<Layanan> layananList = layananService.getAllLayanan();
            return ResponseEntity.ok(layananList);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping
    public ResponseEntity<?> createLayanan(
            @RequestParam String nama,
            @RequestParam Integer harga,
            @RequestParam Integer durasi) {
        try {
            Layanan layanan = layananService.createLayanan(nama, harga, durasi);
            return ResponseEntity.status(HttpStatus.CREATED).body(layanan);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{layananId}")
    public ResponseEntity<?> getLayanan(@PathVariable Integer layananId) {
        try {
            Optional<Layanan> layananOpt = layananService.getLayananById(layananId);
            if (layananOpt.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Layanan tidak ditemukan");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            }
            return ResponseEntity.ok(layananOpt.get());
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{layananId}")
    public ResponseEntity<?> updateLayanan(
            @PathVariable Integer layananId,
            @RequestParam(required = false) String nama,
            @RequestParam(required = false) Integer harga,
            @RequestParam(required = false) Integer durasi) {
        try {
            Layanan layanan = layananService.updateLayanan(layananId, nama, harga, durasi);
            return ResponseEntity.ok(layanan);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{layananId}")
    public ResponseEntity<?> deleteLayanan(@PathVariable Integer layananId) {
        try {
            layananService.deleteLayanan(layananId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Layanan berhasil dihapus");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
