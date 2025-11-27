package com.komdigi.serverapp.repository;

import com.komdigi.serverapp.model.Servis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServisRepository extends JpaRepository<Servis, Integer> {
    List<Servis> findByKendaraanId(Integer kendaraanId);
}
