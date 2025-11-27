package com.komdigi.serverapp.controller;

import com.komdigi.serverapp.model.LayananServis;
import com.komdigi.serverapp.service.LayananServisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/layanan-servis")
public class LayananServisController {

    @Autowired
    private LayananServisService layananServisService;

    @PutMapping("/{layananServisId}")
    public ResponseEntity<?> updateLayananServis(
            @PathVariable Integer layananServisId,
            @RequestParam(required = false) Integer jumlah,
            @RequestParam(required = false) Integer harga,
            @RequestParam(required = false) String catatan,
            @RequestParam(required = false) String status) {
        try {
            LayananServis.StatusLayanan statusLayanan = status != null ? LayananServis.StatusLayanan.valueOf(status) : null;
            LayananServis layananServis = layananServisService.updateLayananServis(layananServisId, jumlah, harga, catatan, statusLayanan);
            return ResponseEntity.ok(layananServis);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{layananServisId}")
    public ResponseEntity<?> deleteLayananServis(@PathVariable Integer layananServisId) {
        try {
            layananServisService.deleteLayananServis(layananServisId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Layanan Servis berhasil dihapus");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
