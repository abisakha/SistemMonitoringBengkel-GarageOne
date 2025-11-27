package com.komdigi.serverapp.service;

import com.komdigi.serverapp.model.Kendaraan;
import com.komdigi.serverapp.model.User;
import com.komdigi.serverapp.repository.KendaraanRepository;
import com.komdigi.serverapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class KendaraanService {

    @Autowired
    private KendaraanRepository kendaraanRepository;

    @Autowired
    private UserRepository userRepository;

    public List<Kendaraan> getAllKendaraan() {
        return kendaraanRepository.findAll();
    }

    public Optional<Kendaraan> getKendaraanById(Integer kendaraanId) {
        return kendaraanRepository.findById(kendaraanId);
    }

    public Kendaraan createKendaraan(Integer userId, String noPolisi, String merk, String tipe, Integer tahun) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User tidak ditemukan");
        }

        Kendaraan kendaraan = new Kendaraan();
        kendaraan.setUser(userOpt.get());
        kendaraan.setNoPolisi(noPolisi);
        kendaraan.setMerk(merk);
        kendaraan.setTipe(tipe);
        kendaraan.setTahun(tahun);

        return kendaraanRepository.save(kendaraan);
    }

    public Kendaraan updateKendaraan(Integer kendaraanId, String noPolisi, String merk, String tipe, Integer tahun) {
        Optional<Kendaraan> kendaraanOpt = kendaraanRepository.findById(kendaraanId);
        if (kendaraanOpt.isEmpty()) {
            throw new RuntimeException("Kendaraan tidak ditemukan");
        }

        Kendaraan kendaraan = kendaraanOpt.get();
        if (noPolisi != null) {
            kendaraan.setNoPolisi(noPolisi);
        }
        if (merk != null) {
            kendaraan.setMerk(merk);
        }
        if (tipe != null) {
            kendaraan.setTipe(tipe);
        }
        if (tahun != null) {
            kendaraan.setTahun(tahun);
        }

        return kendaraanRepository.save(kendaraan);
    }

    public void deleteKendaraan(Integer kendaraanId) {
        if (!kendaraanRepository.existsById(kendaraanId)) {
            throw new RuntimeException("Kendaraan tidak ditemukan");
        }
        kendaraanRepository.deleteById(kendaraanId);
    }

    public List<Kendaraan> getKendaraanByUserId(Integer userId) {
        return kendaraanRepository.findByUserId(userId);
    }
    
    public Optional<Kendaraan> getKendaraanByNoPolisi(String noPolisi) {
        return kendaraanRepository.findByNoPolisi(noPolisi);
    }
}
