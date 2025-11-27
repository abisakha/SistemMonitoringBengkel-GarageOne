package com.komdigi.serverapp.controller;

import com.komdigi.serverapp.model.Kendaraan;
import com.komdigi.serverapp.model.KomponenServis;
import com.komdigi.serverapp.model.LayananServis;
import com.komdigi.serverapp.model.Servis;
import com.komdigi.serverapp.model.Transaksi;
import com.komdigi.serverapp.service.KomponenServisService;
import com.komdigi.serverapp.service.LayananServisService;
import com.komdigi.serverapp.service.ServisService;
import com.komdigi.serverapp.service.TransaksiService;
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
@RequestMapping("/api/servis")
public class ServisController {

    @Autowired
    private ServisService servisService;

    @Autowired
    private LayananServisService layananServisService;

    @Autowired
    private KomponenServisService komponenServisService;

    @Autowired
    private TransaksiService transaksiService;

    @GetMapping
    public ResponseEntity<?> getAllServis() {
        try {
            List<Servis> servisList = servisService.getAllServis();

            List<Map<String, Object>> dto = servisList.stream().map(s -> {
                Map<String, Object> m = new HashMap<>();
                m.put("id", s.getId());
                m.put("tanggalMasuk", s.getTanggalMasuk());
                m.put("tanggalSelesai", s.getTanggalSelesai());
                m.put("status", s.getStatus());
                m.put("createdAt", s.getCreatedAt());

                Kendaraan k = s.getKendaraan();
                if (k != null) {
                    Map<String, Object> kDto = new HashMap<>();
                    kDto.put("id", k.getId());
                    kDto.put("noPolisi", k.getNoPolisi());
                    // alias lama, kalau di JS masih pakai no_polisi
                    kDto.put("no_polisi", k.getNoPolisi());
                    kDto.put("merk", k.getMerk());
                    kDto.put("tipe", k.getTipe());
                    m.put("kendaraan", kDto);
                }

                return m;
            }).toList();

            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }


    @GetMapping("/{servisId}")
    public ResponseEntity<?> getServis(@PathVariable Integer servisId) {
        try {
            Optional<Servis> servisOpt = servisService.getServisById(servisId);
            if (servisOpt.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Servis tidak ditemukan");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            }

            Servis s = servisOpt.get();
            Map<String, Object> m = new HashMap<>();
            m.put("id", s.getId());
            m.put("tanggalMasuk", s.getTanggalMasuk());
            m.put("tanggalSelesai", s.getTanggalSelesai());
            m.put("status", s.getStatus());
            m.put("createdAt", s.getCreatedAt());

            Kendaraan k = s.getKendaraan();
            if (k != null) {
                Map<String, Object> kDto = new HashMap<>();
                kDto.put("id", k.getId());
                kDto.put("noPolisi", k.getNoPolisi());
                kDto.put("no_polisi", k.getNoPolisi());
                kDto.put("merk", k.getMerk());
                kDto.put("tipe", k.getTipe());
                m.put("kendaraan", kDto);
            }

            return ResponseEntity.ok(m);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }


   @PutMapping("/{servisId}")
    public ResponseEntity<?> updateServis(
            @PathVariable Integer servisId,
            @RequestParam(required = false) String tanggalSelesai,
            @RequestParam(required = false) String status) {
        try {
            LocalDate tanggal = null;
            if (tanggalSelesai != null && !tanggalSelesai.isBlank()) {
                tanggal = LocalDate.parse(tanggalSelesai.trim());
            }

            Servis.Status servisStatus = null;
            if (status != null && !status.isBlank()) {
                String s = status.trim().toUpperCase();
                // terima "SELESAI", "selesai", dll
                if (s.startsWith("SELESAI")) {
                    servisStatus = Servis.Status.SELESAI;
                } else if (s.startsWith("DIPROS")) {
                    servisStatus = Servis.Status.DIPROSSES;
                } else if (s.contains("ON") && s.contains("GOING")) {
                    // kalau kamu masih kirim "ON_GOING" / "On Going"
                    servisStatus = Servis.Status.DIPROSSES;
                } else {
                    // default aman
                    servisStatus = Servis.Status.DIPROSSES;
                }
            }

            Servis servis = servisService.updateServis(servisId, tanggal, servisStatus);
            return ResponseEntity.ok(servis);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }


    @DeleteMapping("/{servisId}")
    public ResponseEntity<?> deleteServis(@PathVariable Integer servisId) {
        try {
            servisService.deleteServis(servisId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Servis berhasil dihapus");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{servisId}/layanan")
    public ResponseEntity<?> getServisLayanan(@PathVariable Integer servisId) {
        try {
            List<LayananServis> layananServisList = layananServisService.getLayananServisByServisId(servisId);
            return ResponseEntity.ok(layananServisList);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/{servisId}/layanan")
    public ResponseEntity<?> addLayananToServis(
            @PathVariable Integer servisId,
            @RequestParam Integer layananId,
            @RequestParam(required = false, defaultValue = "1") Integer jumlah,
            @RequestParam(required = false) String catatan) {
        try {
            LayananServis layananServis = layananServisService.createLayananServis(servisId, layananId, jumlah, catatan);
            return ResponseEntity.status(HttpStatus.CREATED).body(layananServis);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{servisId}/komponen")
    public ResponseEntity<?> getServisKomponen(@PathVariable Integer servisId) {
        try {
            List<KomponenServis> komponenServisList = komponenServisService.getKomponenServisByServisId(servisId);
            return ResponseEntity.ok(komponenServisList);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/{servisId}/komponen")
    public ResponseEntity<?> addKomponenToServis(
            @PathVariable Integer servisId,
            @RequestParam Integer komponenId,
            @RequestParam(required = false, defaultValue = "1") Integer jumlah,
            @RequestParam(required = false) String catatan) {
        try {
            KomponenServis komponenServis = komponenServisService.createKomponenServis(servisId, komponenId, jumlah, catatan);
            return ResponseEntity.status(HttpStatus.CREATED).body(komponenServis);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/{servisId}/transaksi")
    public ResponseEntity<?> createTransaksiForServis(
            @PathVariable Integer servisId,
            @RequestParam(required = false) String jenisPembayaran,
            @RequestParam(required = false) String statusPembayaran) {
        try {
            Transaksi.JenisPembayaran jenis = jenisPembayaran != null ? Transaksi.JenisPembayaran.valueOf(jenisPembayaran) : null;
            Transaksi.StatusPembayaran status = statusPembayaran != null ? Transaksi.StatusPembayaran.valueOf(statusPembayaran) : null;
            Transaksi transaksi = transaksiService.createTransaksi(servisId, jenis, status);
            return ResponseEntity.status(HttpStatus.CREATED).body(transaksi);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{servisId}/total")
    public ResponseEntity<?> getServisTotal(@PathVariable Integer servisId) {
        try {
            Integer total = transaksiService.calculateTotal(servisId);
            Map<String, Object> response = new HashMap<>();
            response.put("servisId", servisId);
            response.put("total", total);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{servisId}/transaksi")
    public ResponseEntity<?> getServisTransaksi(@PathVariable Integer servisId) {
        try {
            Optional<Transaksi> transaksiOpt = transaksiService.getTransaksiByServisId(servisId);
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
}
