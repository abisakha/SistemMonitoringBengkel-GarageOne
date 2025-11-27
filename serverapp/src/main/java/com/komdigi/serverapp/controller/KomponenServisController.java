package com.komdigi.serverapp.controller;

import com.komdigi.serverapp.model.KomponenServis;
import com.komdigi.serverapp.service.KomponenServisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/komponen-servis")
public class KomponenServisController {

    @Autowired
    private KomponenServisService komponenServisService;

    @PutMapping("/{komponenServisId}")
    public ResponseEntity<?> updateKomponenServis(
            @PathVariable Integer komponenServisId,
            @RequestParam(required = false) Integer jumlah,
            @RequestParam(required = false) Integer harga,
            @RequestParam(required = false) String catatan) {
        try {
            KomponenServis komponenServis = komponenServisService.updateKomponenServis(komponenServisId, jumlah, harga, catatan);
            return ResponseEntity.ok(komponenServis);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{komponenServisId}")
    public ResponseEntity<?> deleteKomponenServis(@PathVariable Integer komponenServisId) {
        try {
            komponenServisService.deleteKomponenServis(komponenServisId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Komponen Servis berhasil dihapus");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
