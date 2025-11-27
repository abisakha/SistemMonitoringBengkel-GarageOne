package com.komdigi.serverapp.service;

import com.komdigi.serverapp.model.Layanan;
import com.komdigi.serverapp.model.LayananServis;
import com.komdigi.serverapp.model.Servis;
import com.komdigi.serverapp.repository.LayananRepository;
import com.komdigi.serverapp.repository.LayananServisRepository;
import com.komdigi.serverapp.repository.ServisRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LayananServisService {

    @Autowired
    private LayananServisRepository layananServisRepository;

    @Autowired
    private ServisRepository servisRepository;

    @Autowired
    private LayananRepository layananRepository;

    public List<LayananServis> getLayananServisByServisId(Integer servisId) {
        return layananServisRepository.findByServisId(servisId);
    }

    public LayananServis createLayananServis(Integer servisId, Integer layananId, Integer jumlah, String catatan) {
        Optional<Servis> servisOpt = servisRepository.findById(servisId);
        Optional<Layanan> layananOpt = layananRepository.findById(layananId);

        if (servisOpt.isEmpty()) {
            throw new RuntimeException("Servis tidak ditemukan");
        }
        if (layananOpt.isEmpty()) {
            throw new RuntimeException("Layanan tidak ditemukan");
        }

        Layanan layanan = layananOpt.get();
        LayananServis layananServis = new LayananServis();
        layananServis.setServis(servisOpt.get());
        layananServis.setLayanan(layanan);
        layananServis.setJumlah(jumlah);
        layananServis.setHargaSaatItu(layanan.getHarga());
        layananServis.setCatatan(catatan);
        layananServis.setStatus(LayananServis.StatusLayanan.pending);

        return layananServisRepository.save(layananServis);
    }

    public LayananServis updateLayananServis(Integer layananServisId, Integer jumlah, Integer harga, String catatan, LayananServis.StatusLayanan status) {
        Optional<LayananServis> layananServisOpt = layananServisRepository.findById(layananServisId);
        if (layananServisOpt.isEmpty()) {
            throw new RuntimeException("Layanan Servis tidak ditemukan");
        }

        LayananServis layananServis = layananServisOpt.get();
        if (jumlah != null) {
            layananServis.setJumlah(jumlah);
        }
        if (harga != null) {
            layananServis.setHargaSaatItu(harga);
        }
        if (catatan != null) {
            layananServis.setCatatan(catatan);
        }
        if (status != null) {
            layananServis.setStatus(status);
        }

        return layananServisRepository.save(layananServis);
    }

    public void deleteLayananServis(Integer layananServisId) {
        if (!layananServisRepository.existsById(layananServisId)) {
            throw new RuntimeException("Layanan Servis tidak ditemukan");
        }
        layananServisRepository.deleteById(layananServisId);
    }
}
