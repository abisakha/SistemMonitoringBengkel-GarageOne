package com.komdigi.serverapp.repository;

import com.komdigi.serverapp.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {
    Optional<User> findByUsername(String username);
    List<User> findByNamaContainingIgnoreCase(String nama);
     List<User> findByRole(User.Role role);
     List<User> findAll();
}
