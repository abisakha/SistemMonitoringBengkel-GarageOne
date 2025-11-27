package com.komdigi.serverapp.controller;

import com.komdigi.serverapp.model.Komponen;
import com.komdigi.serverapp.service.KomponenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/komponen")
public class KomponenController {

    @Autowired
    private KomponenService komponenService;

    @GetMapping
    public ResponseEntity<?> getAllKomponen() {
        try {
            List<Komponen> komponenList = komponenService.getAllKomponen();
            return ResponseEntity.ok(komponenList);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping
    public ResponseEntity<?> createKomponen(
            @RequestParam String nama,
            @RequestParam Integer harga,
            @RequestParam Integer stock) {
        try {
            Komponen komponen = komponenService.createKomponen(nama, harga, stock);
            return ResponseEntity.status(HttpStatus.CREATED).body(komponen);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{komponenId}")
    public ResponseEntity<?> getKomponen(@PathVariable Integer komponenId) {
        try {
            Optional<Komponen> komponenOpt = komponenService.getKomponenById(komponenId);
            if (komponenOpt.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Komponen tidak ditemukan");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            }
            return ResponseEntity.ok(komponenOpt.get());
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{komponenId}")
    public ResponseEntity<?> updateKomponen(
            @PathVariable Integer komponenId,
            @RequestParam(required = false) String nama,
            @RequestParam(required = false) Integer harga,
            @RequestParam(required = false) Integer stock) {
        try {
            Komponen komponen = komponenService.updateKomponen(komponenId, nama, harga, stock);
            return ResponseEntity.ok(komponen);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{komponenId}")
    public ResponseEntity<?> deleteKomponen(@PathVariable Integer komponenId) {
        try {
            komponenService.deleteKomponen(komponenId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Komponen berhasil dihapus");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
