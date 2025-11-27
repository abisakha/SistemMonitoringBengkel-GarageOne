package com.komdigi.serverapp.repository;

import com.komdigi.serverapp.model.KomponenServis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface KomponenServisRepository extends JpaRepository<KomponenServis, Integer> {
    List<KomponenServis> findByServisId(Integer servisId);
}
