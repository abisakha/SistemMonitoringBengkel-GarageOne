package com.komdigi.serverapp.repository;

import com.komdigi.serverapp.model.LayananServis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LayananServisRepository extends JpaRepository<LayananServis, Integer> {
    List<LayananServis> findByServisId(Integer servisId);
}
