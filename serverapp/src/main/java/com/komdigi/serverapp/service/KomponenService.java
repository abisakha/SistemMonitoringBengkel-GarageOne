package com.komdigi.serverapp.service;

import com.komdigi.serverapp.model.Komponen;
import com.komdigi.serverapp.repository.KomponenRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class KomponenService {

    @Autowired
    private KomponenRepository komponenRepository;

    public List<Komponen> getAllKomponen() {
        return komponenRepository.findAll();
    }

    public Optional<Komponen> getKomponenById(Integer komponenId) {
        return komponenRepository.findById(komponenId);
    }

    public Komponen createKomponen(String nama, Integer harga, Integer stock) {
        Komponen komponen = new Komponen();
        komponen.setNama(nama);
        komponen.setHarga(harga);
        komponen.setStock(stock);

        return komponenRepository.save(komponen);
    }

    public Komponen updateKomponen(Integer komponenId, String nama, Integer harga, Integer stock) {
        Optional<Komponen> komponenOpt = komponenRepository.findById(komponenId);
        if (komponenOpt.isEmpty()) {
            throw new RuntimeException("Komponen tidak ditemukan");
        }

        Komponen komponen = komponenOpt.get();
        if (nama != null) {
            komponen.setNama(nama);
        }
        if (harga != null) {
            komponen.setHarga(harga);
        }
        if (stock != null) {
            komponen.setStock(stock);
        }

        return komponenRepository.save(komponen);
    }

    public void deleteKomponen(Integer komponenId) {
        if (!komponenRepository.existsById(komponenId)) {
            throw new RuntimeException("Komponen tidak ditemukan");
        }
        komponenRepository.deleteById(komponenId);
    }
}
