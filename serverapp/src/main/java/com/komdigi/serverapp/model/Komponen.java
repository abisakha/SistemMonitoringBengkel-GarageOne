package com.komdigi.serverapp.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "komponen")
@Getter
@Setter
public class Komponen {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "komponen_id")
    private Integer id;

    @Column(length = 100, nullable = false)
    private String nama;

    @Column(nullable = false, precision = 12, scale = 2)
    private Integer harga;

    @Column(nullable = false)
    private Integer stock;
    
    public Integer getStock() {
        return this.stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }
}
