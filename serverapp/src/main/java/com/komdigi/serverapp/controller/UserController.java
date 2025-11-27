package com.komdigi.serverapp.controller;

import com.komdigi.serverapp.model.Kendaraan;
import com.komdigi.serverapp.model.Servis;
import com.komdigi.serverapp.model.Transaksi;
import com.komdigi.serverapp.model.User;
import com.komdigi.serverapp.service.KendaraanService;
import com.komdigi.serverapp.service.ServisService;
import com.komdigi.serverapp.service.TransaksiService;
import com.komdigi.serverapp.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private KendaraanService kendaraanService;

    @Autowired
    private ServisService servisService;

    @Autowired
    private TransaksiService transaksiService;

    @PostMapping
    public ResponseEntity<?> createUser(
            @RequestParam String username,
            @RequestParam String password,
            @RequestParam(required = false) String nama,
            @RequestParam(required = false) String noHp) {
        try {
            if (username.isBlank() || password.isBlank()) {
                throw new RuntimeException("Username dan password wajib diisi");
            }
            User user = userService.createUser(username, password, nama, noHp, User.Role.USER);
            return ResponseEntity.status(HttpStatus.CREATED).body(user);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
	    }
    }

    @GetMapping
        public ResponseEntity<?> getAllUsers() {
        try {
            List<User> users = userService.getAllUsers();
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
	
	    @GetMapping("/{userId}/servis")
	    public ResponseEntity<?> getUserServis(@PathVariable Integer userId) {
	        try {
	            List<Servis> servisList = servisService.getServisByUserId(userId);
	            return ResponseEntity.ok(servisList);
	        } catch (Exception e) {
	            Map<String, String> error = new HashMap<>();
	            error.put("error", e.getMessage());
	            return ResponseEntity.badRequest().body(error);
	        }
	    }
	
	    @GetMapping("/{userId}/transaksi")
	    public ResponseEntity<?> getUserTransaksi(@PathVariable Integer userId) {
	        try {
	            List<Transaksi> transaksiList = transaksiService.getTransaksiByUserId(userId);
	            return ResponseEntity.ok(transaksiList);
	        } catch (Exception e) {
	            Map<String, String> error = new HashMap<>();
	            error.put("error", e.getMessage());
	            return ResponseEntity.badRequest().body(error);
	        }
	    }
	

    @GetMapping("/{userId}")
    public ResponseEntity<?> getUser(@PathVariable Integer userId) {
        try {
            Optional<User> userOpt = userService.getUserById(userId);
            if (userOpt.isEmpty() || userOpt.get().getRole() == User.Role.ADMIN) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "User tidak ditemukan");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            }
            return ResponseEntity.ok(userOpt.get());
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

	    @PutMapping("/{userId}")
	    public ResponseEntity<?> updateUser(
	            @PathVariable Integer userId,
	            @RequestParam(required = false) String nama,
	            @RequestParam(required = false) String noHp) {
	        try {
	            User loggedInUser = userService.getLoggedInUser();
	            Optional<User> targetUserOpt = userService.getUserById(userId);
	
	            if (targetUserOpt.isEmpty()) {
	                Map<String, String> error = new HashMap<>();
	                error.put("error", "User yang dituju tidak ditemukan");
	                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
	            }
	
	            User targetUser = targetUserOpt.get();
	
	            if (!userService.canModifyUser(loggedInUser, targetUser)) {
	                Map<String, String> error = new HashMap<>();
	                error.put("error", "Anda tidak memiliki izin untuk mengubah user ini");
	                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
	            }
	
	            User user = userService.updateUser(userId, nama, noHp);
	            return ResponseEntity.ok(user);
	        } catch (Exception e) {
	            Map<String, String> error = new HashMap<>();
	            error.put("error", e.getMessage());
	            return ResponseEntity.badRequest().body(error);
	        }
	    }


	    @DeleteMapping("/{userId}")
	    public ResponseEntity<?> deleteUser(@PathVariable Integer userId) {
	        try {
	            User loggedInUser = userService.getLoggedInUser();
	            Optional<User> targetUserOpt = userService.getUserById(userId);
	
	            if (targetUserOpt.isEmpty()) {
	                Map<String, String> error = new HashMap<>();
	                error.put("error", "User yang dituju tidak ditemukan");
	                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
	            }
	
	            User targetUser = targetUserOpt.get();
	
	            if (!userService.canModifyUser(loggedInUser, targetUser)) {
	                Map<String, String> error = new HashMap<>();
	                error.put("error", "Anda tidak memiliki izin untuk menghapus user ini");
	                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
	            }
	
	            userService.deleteUser(userId);
	            Map<String, String> response = new HashMap<>();
	            response.put("message", "User berhasil dihapus");
	            return ResponseEntity.ok(response);
	        } catch (Exception e) {
	            Map<String, String> error = new HashMap<>();
	            error.put("error", e.getMessage());
	            return ResponseEntity.badRequest().body(error);
	        }
	    }

    @GetMapping("/search/{nama}")
    public ResponseEntity<?> searchUserByNama(@PathVariable String nama) {
        try {
            List<User> users = userService.searchUserByNama(nama);
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{userId}/kendaraan")
    public ResponseEntity<?> getUserKendaraan(@PathVariable Integer userId) {
        try {
            List<Kendaraan> kendaraanList = kendaraanService.getKendaraanByUserId(userId);
            return ResponseEntity.ok(kendaraanList);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/{userId}/kendaraan")
    public ResponseEntity<?> addKendaraanToUser(
            @PathVariable Integer userId,
            @RequestParam String noPolisi,
            @RequestParam(required = false) String merk,
            @RequestParam(required = false) String tipe,
            @RequestParam(required = false) Integer tahun) {
        try {
            Kendaraan kendaraan = kendaraanService.createKendaraan(userId, noPolisi, merk, tipe, tahun);
            return ResponseEntity.status(HttpStatus.CREATED).body(kendaraan);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}