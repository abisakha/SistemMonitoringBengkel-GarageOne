package com.komdigi.serverapp.repository;

import com.komdigi.serverapp.model.Kendaraan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface KendaraanRepository extends JpaRepository<Kendaraan, Integer> {
    List<Kendaraan> findByUserId(Integer userId);
    Optional<Kendaraan> findByNoPolisi(String noPolisi);
}
