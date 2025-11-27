package com.komdigi.serverapp;

import com.komdigi.serverapp.model.User;
import com.komdigi.serverapp.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;

@SpringBootApplication
public class ServerappApplication {

    public static void main(String[] args) {
        SpringApplication.run(ServerappApplication.class, args);
		System.out.println("Server is Running broo..");
    }

    // ✅ Tambahkan kode ini di bawah method main()
    @Bean
    CommandLineRunner initAdmin(UserRepository repo, PasswordEncoder encoder) {
        return args -> {
            // cek apakah admin sudah ada
            if (repo.findByUsername("admin").isEmpty()) {
                User u = new User();
                u.setRole(User.Role.ADMIN);
                u.setNama("Admin Utama");
                u.setUsername("admin");
                u.setPassword(encoder.encode("admin123")); // password hash otomatis
                u.setNoHp("081234567890");
                u.setCreatedAt(LocalDateTime.now());
                repo.save(u);
                System.out.println("✅ Admin default dibuat (username=admin, password=admin123)");
            } else {
                System.out.println("ℹ️ Admin sudah ada, tidak dibuat ulang.");
            }
        };
    }
}
