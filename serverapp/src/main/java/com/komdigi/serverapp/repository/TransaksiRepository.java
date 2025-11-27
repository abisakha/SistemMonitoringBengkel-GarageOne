package com.komdigi.serverapp.repository;

import com.komdigi.serverapp.model.Transaksi;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.List;

@Repository
public interface TransaksiRepository extends JpaRepository<Transaksi, Integer> {
    Optional<Transaksi> findByServisId(Integer servisId);
     
    List<Transaksi> findAllByOrderByCreatedAtDesc();
    List<Transaksi> findTop5ByOrderByCreatedAtDesc();

    List<Transaksi> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);
    List<Transaksi> findByStatusAndCreatedAtBetween(Transaksi.StatusPembayaran status,
                                                    LocalDateTime start, LocalDateTime end);
}
