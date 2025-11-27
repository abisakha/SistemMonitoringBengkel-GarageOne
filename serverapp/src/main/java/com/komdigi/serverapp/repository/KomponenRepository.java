package com.komdigi.serverapp.repository;

import com.komdigi.serverapp.model.Komponen;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface KomponenRepository extends JpaRepository<Komponen, Integer> {
}
