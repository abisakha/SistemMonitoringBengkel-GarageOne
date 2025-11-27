package com.komdigi.serverapp.service;

import com.komdigi.serverapp.model.Kendaraan;
import com.komdigi.serverapp.model.Servis;
import com.komdigi.serverapp.model.Transaksi;

import com.komdigi.serverapp.repository.KendaraanRepository;
import com.komdigi.serverapp.repository.ServisRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ServisService {

    @Autowired
    private ServisRepository servisRepository;

    @Autowired
    private KendaraanRepository kendaraanRepository;

    @Autowired
    private TransaksiService transaksiService;

    /* ===================== GET ALL ===================== */
    public List<Servis> getAllServis() {
        return servisRepository.findAll();
    }

    /* ===================== GET BY ID ===================== */
    public Optional<Servis> getServisById(Integer servisId) {
        return servisRepository.findById(servisId);
    }

    /* ===================== CREATE SERVIS ===================== */
    public Servis createServis(Integer kendaraanId, LocalDate tanggalMasuk) {

        Kendaraan kendaraan = kendaraanRepository.findById(kendaraanId)
                .orElseThrow(() -> new RuntimeException("Kendaraan tidak ditemukan"));

        Servis servis = new Servis();
        servis.setKendaraan(kendaraan);
        servis.setTanggalMasuk(tanggalMasuk);
        servis.setStatus(Servis.Status.DIPROSSES);

        return servisRepository.save(servis);
    }

    /* ===================== UPDATE SERVIS ===================== */
    public Servis updateServis(Integer servisId, LocalDate tanggalSelesai, Servis.Status status) {

        Servis servis = servisRepository.findById(servisId)
                .orElseThrow(() -> new RuntimeException("Servis tidak ditemukan"));

        Servis.Status statusLama = servis.getStatus();

        if (tanggalSelesai != null) {
            servis.setTanggalSelesai(tanggalSelesai);
        }
        if (status != null) {
            servis.setStatus(status);
        }

        Servis updated = servisRepository.save(servis);

        // Jika berubah menjadi SELESAI → buat transaksi otomatis
        boolean berubahKeSelesai =
                statusLama != Servis.Status.SELESAI &&
                updated.getStatus() == Servis.Status.SELESAI;

        if (berubahKeSelesai) {
            boolean sudahAdaTransaksi =
                    transaksiService.getTransaksiByServisId(updated.getId()).isPresent();

            if (!sudahAdaTransaksi) {
                transaksiService.createTransaksi(
                        updated.getId(),
                        Transaksi.JenisPembayaran.TRANSFER,
                        Transaksi.StatusPembayaran.BELUM_BAYAR
                );
            }
        }

        return updated;
    }

    /* ===================== DELETE SERVIS ===================== */
    public void deleteServis(Integer servisId) {
        if (!servisRepository.existsById(servisId)) {
            throw new RuntimeException("Servis tidak ditemukan");
        }
        servisRepository.deleteById(servisId);
    }

    /* ===================== LIST BY KENDARAAN ===================== */
    public List<Servis> getServisByKendaraanId(Integer kendaraanId) {
        return servisRepository.findByKendaraanId(kendaraanId);
    }

    /* ===================== LIST BY USER ===================== */
    public List<Servis> getServisByUserId(Integer userId) {
        List<Kendaraan> kendaraanList = kendaraanRepository.findByUserId(userId);

        return kendaraanList.stream()
                .flatMap(k -> servisRepository.findByKendaraanId(k.getId()).stream())
                .collect(Collectors.toList());
    }
}
