package com.komdigi.serverapp.service;

import com.komdigi.serverapp.model.KomponenServis;
import com.komdigi.serverapp.model.LayananServis;
import com.komdigi.serverapp.model.Servis;
import com.komdigi.serverapp.model.Transaksi;
import com.komdigi.serverapp.repository.KomponenServisRepository;
import com.komdigi.serverapp.repository.LayananServisRepository;
import com.komdigi.serverapp.repository.ServisRepository;
import com.komdigi.serverapp.repository.TransaksiRepository;
import com.komdigi.serverapp.model.Kendaraan;
import com.komdigi.serverapp.repository.KendaraanRepository;
import java.util.stream.Collectors;
import java.util.ArrayList;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TransaksiService {

    @Autowired
    private TransaksiRepository transaksiRepository;

    @Autowired
    private ServisRepository servisRepository;

    @Autowired
    private LayananServisRepository layananServisRepository;

    @Autowired
    private KomponenServisRepository komponenServisRepository;

    @Autowired
    private KendaraanRepository kendaraanRepository;



    public List<Transaksi> getAllTransaksi() {
        return transaksiRepository.findAll();
    }

    public Optional<Transaksi> getTransaksiById(Integer transaksiId) {
        return transaksiRepository.findById(transaksiId);
    }

    public Transaksi createTransaksi(Integer servisId, Transaksi.JenisPembayaran jenisPembayaran, Transaksi.StatusPembayaran statusPembayaran) {
        Optional<Servis> servisOpt = servisRepository.findById(servisId);
        if (servisOpt.isEmpty()) {
            throw new RuntimeException("Servis tidak ditemukan");
        }

        // Check if transaction already exists for this service
        if (transaksiRepository.findByServisId(servisId).isPresent()) {
            throw new RuntimeException("Transaksi untuk servis ini sudah ada");
        }

        // Calculate total from layanan and komponen
        Integer total = calculateTotal(servisId);

        Transaksi transaksi = new Transaksi();
        transaksi.setServis(servisOpt.get());
        transaksi.setTotal(total);
        transaksi.setJenis(jenisPembayaran != null ? jenisPembayaran : Transaksi.JenisPembayaran.TRANSFER);
        transaksi.setStatus(statusPembayaran != null ? statusPembayaran : Transaksi.StatusPembayaran.BELUM_BAYAR);

        return transaksiRepository.save(transaksi);
    }

    public Transaksi updateTransaksi(Integer transaksiId, Integer total, Transaksi.JenisPembayaran jenisPembayaran, Transaksi.StatusPembayaran status) {
        Optional<Transaksi> transaksiOpt = transaksiRepository.findById(transaksiId);
        if (transaksiOpt.isEmpty()) {
            throw new RuntimeException("Transaksi tidak ditemukan");
        }

        Transaksi transaksi = transaksiOpt.get();
        if (total != null) {
            transaksi.setTotal(total);
        }
        if (jenisPembayaran != null) {
            transaksi.setJenis(jenisPembayaran);
        }
        if (status != null) {
            transaksi.setStatus(status);
        }

        return transaksiRepository.save(transaksi);
    }

    public void deleteTransaksi(Integer transaksiId) {
        if (!transaksiRepository.existsById(transaksiId)) {
            throw new RuntimeException("Transaksi tidak ditemukan");
        }
        transaksiRepository.deleteById(transaksiId);
    }

    public Optional<Transaksi> getTransaksiByServisId(Integer servisId) {
        return transaksiRepository.findByServisId(servisId);
    }

    public List<Transaksi> getTransaksiByUserId(Integer userId) {
        List<Kendaraan> kendaraanList = kendaraanRepository.findByUserId(userId);
        List<Servis> servisList = kendaraanList.stream()
                .flatMap(kendaraan -> servisRepository.findByKendaraanId(kendaraan.getId()).stream())
                .collect(Collectors.toList());

        List<Transaksi> transaksiList = new ArrayList<>();
        for (Servis servis : servisList) {
            transaksiRepository.findByServisId(servis.getId()).ifPresent(transaksiList::add);
        }
        return transaksiList;
    }

    
    public Integer calculateTotal(Integer servisId) {
        List<LayananServis> layananServisList = layananServisRepository.findByServisId(servisId);
        List<KomponenServis> komponenServisList = komponenServisRepository.findByServisId(servisId);

        Integer total = 0;

        for (LayananServis ls : layananServisList) {
            total += ls.getHargaSaatItu() * ls.getJumlah();
        }

        for (KomponenServis ks : komponenServisList) {
            total += ks.getHargaSaatItu() * ks.getJumlah();
        }

        return total;
    }
}