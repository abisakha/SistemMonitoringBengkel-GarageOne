package com.komdigi.serverapp.service;

import com.komdigi.serverapp.model.Komponen;
import com.komdigi.serverapp.model.KomponenServis;
import com.komdigi.serverapp.model.Servis;
import com.komdigi.serverapp.repository.KomponenRepository;
import com.komdigi.serverapp.repository.KomponenServisRepository;
import com.komdigi.serverapp.repository.ServisRepository;

import jakarta.transaction.Transactional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class KomponenServisService {

    @Autowired
    private KomponenServisRepository komponenServisRepository;

    @Autowired
    private ServisRepository servisRepository;

    @Autowired
    private KomponenRepository komponenRepository;

    public List<KomponenServis> getKomponenServisByServisId(Integer servisId) {
        return komponenServisRepository.findByServisId(servisId);
    }

    @Transactional
    public KomponenServis createKomponenServis(Integer servisId, Integer komponenId, Integer jumlah, String catatan) {
        Optional<Servis> servisOpt = servisRepository.findById(servisId);
        Optional<Komponen> komponenOpt = komponenRepository.findById(komponenId);
        
        if (servisOpt.isEmpty()) {
            throw new RuntimeException("Servis tidak ditemukan");
        }
        if (komponenOpt.isEmpty()) {
            throw new RuntimeException("Komponen tidak ditemukan");
        }

        Komponen komponen = komponenOpt.get();

        if (komponen.getStock() < jumlah){
            throw new RuntimeException("Stok tidak mencukupi");
        }

        komponen.setStock(komponen.getStock() - jumlah);
        komponenRepository.save(komponen);

        KomponenServis komponenServis = new KomponenServis();
        komponenServis.setServis(servisOpt.get());
        komponenServis.setKomponen(komponen);
        komponenServis.setJumlah(jumlah);
        komponenServis.setHargaSaatItu(komponen.getHarga());
        komponenServis.setCatatan(catatan);

        return komponenServisRepository.save(komponenServis);
    }

    @Transactional
    public KomponenServis updateKomponenServis(Integer komponenServisId, Integer jumlahBaru, Integer hargaBaru, String catatanBaru) {
    KomponenServis ks = komponenServisRepository.findById(komponenServisId)
            .orElseThrow(() -> new RuntimeException("Komponen Servis tidak ditemukan"));

    Komponen komponen = ks.getKomponen();

    if (jumlahBaru != null) {
        int jumlahLama = ks.getJumlah();
        int selisih = jumlahBaru - jumlahLama;

        // Jika ada perubahan jumlah, sesuaikan stok
        if (selisih > 0) {
            // user menambah pembelian → stok berkurang
            if (komponen.getStock() < selisih) {
                throw new RuntimeException("Stok tidak mencukupi");
            }
            komponen.setStock(komponen.getStock() - selisih);
        } else if (selisih < 0) {
            // user mengurangi pembelian → stok kembali bertambah
            komponen.setStock(komponen.getStock() + Math.abs(selisih));
        }

        ks.setJumlah(jumlahBaru);
    }

    if (hargaBaru != null) {
        ks.setHargaSaatItu(hargaBaru);
    }

    if (catatanBaru != null) {
        ks.setCatatan(catatanBaru);
    }

    komponenRepository.save(komponen);
    return komponenServisRepository.save(ks);
}
    @Transactional
    public void deleteKomponenServis(Integer komponenServisId) {
        KomponenServis ks = komponenServisRepository.findById(komponenServisId)
                .orElseThrow(() -> new RuntimeException("Komponen Servis tidak ditemukan"));

        Komponen komponen = ks.getKomponen();

        // Tambah stok kembali sesuai jumlah yang dibatalkan
        komponen.setStock(komponen.getStock() + ks.getJumlah());
        komponenRepository.save(komponen);

        komponenServisRepository.delete(ks);
    }
}
