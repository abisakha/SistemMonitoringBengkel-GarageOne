package com.komdigi.serverapp.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;


@Entity
@Table(name = "layanan")
@Getter
@Setter
public class Layanan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "layanan_id")
    private Integer id;

    @Column(length = 100, nullable = false)
    private String nama;

    @Column(nullable = false, precision = 12, scale = 2)
    private Integer harga;

    @Column(nullable = false)
    private Integer durasi; // dalam menit

}
