package com.komdigi.serverapp.service;

import com.komdigi.serverapp.model.Layanan;
import com.komdigi.serverapp.repository.LayananRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LayananService {

    @Autowired
    private LayananRepository layananRepository;

    public List<Layanan> getAllLayanan() {
        return layananRepository.findAll();
    }

    public Optional<Layanan> getLayananById(Integer layananId) {
        return layananRepository.findById(layananId);
    }

    public Layanan createLayanan(String nama, Integer harga, Integer durasi) {
        Layanan layanan = new Layanan();
        layanan.setNama(nama);
        layanan.setHarga(harga);
        layanan.setDurasi(durasi);

        return layananRepository.save(layanan);
    }

    public Layanan updateLayanan(Integer layananId, String nama, Integer harga, Integer durasi) {
        Optional<Layanan> layananOpt = layananRepository.findById(layananId);
        if (layananOpt.isEmpty()) {
            throw new RuntimeException("Layanan tidak ditemukan");
        }

        Layanan layanan = layananOpt.get();
        if (nama != null) {
            layanan.setNama(nama);
        }
        if (harga != null) {
            layanan.setHarga(harga);
        }
        if (durasi != null) {
            layanan.setDurasi(durasi);
        }

        return layananRepository.save(layanan);
    }

    public void deleteLayanan(Integer layananId) {
        if (!layananRepository.existsById(layananId)) {
            throw new RuntimeException("Layanan tidak ditemukan");
        }
        layananRepository.deleteById(layananId);
    }
}
