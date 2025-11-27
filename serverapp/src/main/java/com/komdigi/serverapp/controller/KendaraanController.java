package com.komdigi.serverapp.controller;

import com.komdigi.serverapp.model.Kendaraan;
import com.komdigi.serverapp.model.Servis;
import com.komdigi.serverapp.service.KendaraanService;
import com.komdigi.serverapp.service.ServisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/kendaraan")
public class KendaraanController {

    @Autowired
    private KendaraanService kendaraanService;

    @Autowired
    private ServisService servisService;

    @GetMapping
    public ResponseEntity<?> getAllKendaraan() {
        try {
            List<Kendaraan> kendaraanList = kendaraanService.getAllKendaraan();
            return ResponseEntity.ok(kendaraanList);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    	@GetMapping("/search/{noPolisi}")
	    public ResponseEntity<?> searchKendaraanByNoPolisi(@PathVariable String noPolisi) {
	        try {
	            Optional<Kendaraan> kendaraanOpt = kendaraanService.getKendaraanByNoPolisi(noPolisi);
	            if (kendaraanOpt.isEmpty()) {
	                Map<String, String> error = new HashMap<>();
	                error.put("error", "Kendaraan tidak ditemukan");
	                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
	            }
	            return ResponseEntity.ok(kendaraanOpt.get());
	        } catch (Exception e) {
	            Map<String, String> error = new HashMap<>();
	            error.put("error", e.getMessage());
	            return ResponseEntity.badRequest().body(error);
	        }
	    }

    @GetMapping("/{kendaraanId}")
    public ResponseEntity<?> getKendaraan(@PathVariable Integer kendaraanId) {
        try {
            Optional<Kendaraan> kendaraanOpt = kendaraanService.getKendaraanById(kendaraanId);
            if (kendaraanOpt.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Kendaraan tidak ditemukan");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            }
            return ResponseEntity.ok(kendaraanOpt.get());
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{kendaraanId}")
    public ResponseEntity<?> updateKendaraan(
            @PathVariable Integer kendaraanId,
            @RequestParam(required = false) String noPolisi,
            @RequestParam(required = false) String merk,
            @RequestParam(required = false) String tipe,
            @RequestParam(required = false) Integer tahun) {
        try {
            Kendaraan kendaraan = kendaraanService.updateKendaraan(kendaraanId, noPolisi, merk, tipe, tahun);
            return ResponseEntity.ok(kendaraan);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{kendaraanId}")
    public ResponseEntity<?> deleteKendaraan(@PathVariable Integer kendaraanId) {
        try {
            kendaraanService.deleteKendaraan(kendaraanId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Kendaraan berhasil dihapus");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{kendaraanId}/servis")
    public ResponseEntity<?> getKendaraanServis(@PathVariable Integer kendaraanId) {
        try {
            List<Servis> servisList = servisService.getServisByKendaraanId(kendaraanId);
            return ResponseEntity.ok(servisList);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/{kendaraanId}/servis")
    public ResponseEntity<?> addServisToKendaraan(
            @PathVariable Integer kendaraanId,
            @RequestParam(required = false) String tanggalMasuk) {
        try {
            LocalDate tanggal = tanggalMasuk != null ? LocalDate.parse(tanggalMasuk) : LocalDate.now();
            Servis servis = servisService.createServis(kendaraanId, tanggal);
            return ResponseEntity.status(HttpStatus.CREATED).body(servis);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
