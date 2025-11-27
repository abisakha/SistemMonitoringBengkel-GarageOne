package com.komdigi.serverapp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.Setter;
import jakarta.persistence.Transient;
import java.util.Map;

@Entity
@Table(name = "komponen_servis")

@Getter
@Setter

public class KomponenServis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "komponen_servis_id")
    private Integer id;

    @ManyToOne
    @JsonIgnore
    @JoinColumn(name = "servis_id", nullable = false)
    private Servis servis;

    @ManyToOne
    @JoinColumn(name = "komponen_id", nullable = false)
    private Komponen komponen;

    @Column(nullable = false)
    private Integer jumlah;

    @Column(name = "harga_saat_itu", nullable = false)
    private Integer hargaSaatItu;

    @Column(columnDefinition = "TEXT")
    private String catatan;

    @Transient 
    private Map<String, Object> servisMap;

    public Map<String, Object> getServisMap() {
        return servisMap;
    }

    public void setServisMap(Map<String, Object> servisMap) {
        this.servisMap = servisMap;
    }
    
}
