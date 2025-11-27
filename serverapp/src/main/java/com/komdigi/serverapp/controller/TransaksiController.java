package com.komdigi.serverapp.controller;

import com.komdigi.serverapp.model.Kendaraan;
import com.komdigi.serverapp.model.Servis;
import com.komdigi.serverapp.model.Transaksi;
import com.komdigi.serverapp.service.TransaksiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;   // <== tambahan import

@RestController
@RequestMapping("/api/transaksi")
public class TransaksiController {

    @Autowired
    private TransaksiService transaksiService;

    // ================== GET ALL (sudah ada nopol) ==================
    @GetMapping
    public ResponseEntity<?> getAllTransaksi() {
        try {
            List<Transaksi> transaksiList = transaksiService.getAllTransaksi();

            // mapping manual ke Map<String,Object> (tanpa DTO class)
            List<Map<String, Object>> result = transaksiList.stream()
                    .map(t -> {
                        Map<String, Object> m = new HashMap<>();
                        m.put("id", t.getId());
                        m.put("total", t.getTotal());
                        m.put("jenis", t.getJenis());           // enum dikirim apa adanya
                        m.put("status", t.getStatus());         // enum
                        m.put("createdAt", t.getCreatedAt());

                        Servis s = t.getServis();
                        if (s != null) {
                            m.put("servisId", s.getId());
                            Kendaraan k = s.getKendaraan();
                            if (k != null) {
                                m.put("kendaraanId", k.getId());
                                m.put("nopol", k.getNoPolisi());        // <== ini yang dipakai FE
                                m.put("merk", k.getMerk());
                                m.put("tipe", k.getTipe());
                            } else {
                                m.put("nopol", "-");
                            }
                        } else {
                            m.put("nopol", "-");
                        }
                        return m;
                    })
                    .collect(Collectors.toList());

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // ================== GET BY ID ==================
    @GetMapping("/{transaksiId}")
    public ResponseEntity<?> getTransaksi(@PathVariable Integer transaksiId) {
        try {
            Optional<Transaksi> transaksiOpt = transaksiService.getTransaksiById(transaksiId);
            if (transaksiOpt.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Transaksi tidak ditemukan");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            }
            return ResponseEntity.ok(transaksiOpt.get());
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // ================== UPDATE ==================
    @PutMapping("/{transaksiId}")
    public ResponseEntity<?> updateTransaksi(
            @PathVariable Integer transaksiId,
            @RequestParam(required = false) Integer total,
            @RequestParam(required = false) String jenisPembayaran,
            @RequestParam(required = false) String status) {
        try {
            Transaksi.JenisPembayaran jenis = jenisPembayaran != null
                    ? Transaksi.JenisPembayaran.valueOf(jenisPembayaran)
                    : null;
            Transaksi.StatusPembayaran statusPembayaran = status != null
                    ? Transaksi.StatusPembayaran.valueOf(status)
                    : null;
            Transaksi transaksi = transaksiService.updateTransaksi(transaksiId, total, jenis, statusPembayaran);
            return ResponseEntity.ok(transaksi);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // ================== DELETE ==================
    @DeleteMapping("/{transaksiId}")
    public ResponseEntity<?> deleteTransaksi(@PathVariable Integer transaksiId) {
        try {
            transaksiService.deleteTransaksi(transaksiId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Transaksi berhasil dihapus");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
