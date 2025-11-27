package com.komdigi.serverapp.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "transaksi")
@Getter
@Setter
public class Transaksi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transaksi_id")
    private Integer id;

    @OneToOne
    @JsonIgnore
    @JoinColumn(name = "servis_id", nullable = false, unique = true)
    private Servis servis;

    @Column(nullable = false, precision = 12, scale = 2)
    private Integer total;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private JenisPembayaran jenis;

    @Enumerated(EnumType.STRING)
    private StatusPembayaran status = StatusPembayaran.BELUM_BAYAR;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();


    // ===== ENUMS =====
    public enum JenisPembayaran {
        CASH, TRANSFER
    }

    public enum StatusPembayaran {
        BELUM_BAYAR, SUDAH_BAYAR
    }
}
