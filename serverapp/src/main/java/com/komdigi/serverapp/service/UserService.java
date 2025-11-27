package com.komdigi.serverapp.service;

import com.komdigi.serverapp.model.User;
import com.komdigi.serverapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public User createUser(String username, String password, String nama, String noHp, User.Role role) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new RuntimeException("Username sudah terdaftar");
        }

        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password));
        user.setNama(nama);
        user.setNoHp(noHp);
        user.setRole(role != null ? role : User.Role.USER);

        return userRepository.save(user);
    }

    public Optional<User> getUserById(Integer userId) {
        return userRepository.findById(userId);
    }

    public User updateUser(Integer userId, String nama, String noHp) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User tidak ditemukan");
        }

        User user = userOpt.get();
        if (nama != null) {
            user.setNama(nama);
        }
        if (noHp != null) {
            user.setNoHp(noHp);
        }

        return userRepository.save(user);
    }

    public void deleteUser(Integer userId) {
        if (!userRepository.existsById(userId)) {
            throw new RuntimeException("User tidak ditemukan");
        }
        userRepository.deleteById(userId);
    }

    public List<User> searchUserByNama(String nama) {
        return userRepository.findByNamaContainingIgnoreCase(nama);
    }
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserByUsername(String username) {
        return userRepository.findByUsername(username);
    }
    
    public User getLoggedInUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User belum login");
        }
        String username = authentication.getName();
        return getUserByUsername(username)
                .orElseThrow(() -> new RuntimeException("User yang login tidak ditemukan"));
    }

    public boolean canModifyUser(User loggedInUser, User targetUser) {
        // User can always modify themselves
        if (loggedInUser.getId().equals(targetUser.getId())) {
            return true;
        }

        // Admin can modify any user, including other admins
        if (loggedInUser.getRole() == User.Role.ADMIN) {
            return true;
        }

        // Regular user can only modify other regular users
        if (loggedInUser.getRole() == User.Role.USER && targetUser.getRole() == User.Role.USER) {
            return true;
        }

        // Regular user cannot modify admin user
        return false;
    }
}
