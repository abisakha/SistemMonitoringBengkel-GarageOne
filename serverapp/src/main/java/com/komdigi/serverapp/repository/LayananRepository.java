package com.komdigi.serverapp.repository;

import com.komdigi.serverapp.model.Layanan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LayananRepository extends JpaRepository<Layanan, Integer> {
}
