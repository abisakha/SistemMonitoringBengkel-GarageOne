package com.komdigi.serverapp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;


@Entity
@Table(name = "layanan_servis")
@Getter
@Setter
public class LayananServis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "layanan_servis_id")
    private Integer id;

    @ManyToOne
    @JsonIgnore
    @JoinColumn(name = "servis_id", nullable = false)
    private Servis servis;

    @ManyToOne
    @JoinColumn(name = "layanan_id", nullable = false)
    private Layanan layanan;

    @Column(nullable = false)
    private Integer jumlah;

    @Column(name = "harga_saat_itu", nullable = false)
    private Integer hargaSaatItu;

    @Column(columnDefinition = "TEXT")
    private String catatan;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusLayanan status;

    public enum StatusLayanan {
        pending,
        selesai
    }
}
