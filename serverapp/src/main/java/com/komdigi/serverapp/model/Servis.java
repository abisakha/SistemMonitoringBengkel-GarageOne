package com.komdigi.serverapp.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "servis")
@Getter
@Setter
public class Servis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "servis_id")
    private Integer id;

    @ManyToOne
    @JsonIgnore
    @JoinColumn(name = "kendaraan_id", nullable = false)
    private Kendaraan kendaraan;

    @Column(name = "tanggal_masuk", nullable = false)
    private LocalDate tanggalMasuk;

    @Column(name = "tanggal_selesai")
    private LocalDate tanggalSelesai;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.DIPROSSES;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public enum Status {
        DIPROSSES,
        SELESAI,
        BATAL
    }
}
