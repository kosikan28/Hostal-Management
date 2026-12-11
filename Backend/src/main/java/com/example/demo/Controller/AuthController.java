package com.example.demo.Controller;

import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Modal.User;
import com.example.demo.Respository.UserRespository;
import com.example.demo.Security.JwtUtil;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "http://localhost:3000"})
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authManager;
    private final UserRespository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(AuthenticationManager authManager, UserRespository userRepository,
                          PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.authManager = authManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");

        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Username and password are required"));
        }

        if (userRepository.existsByUsername(username)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Username already exists"));
        }

        User user = new User(username, passwordEncoder.encode(password), "RESIDENT");
        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "User registered successfully"));
    }

    @PostMapping({"/register-warden", "/register-admin"})
    public ResponseEntity<?> registerWarden(@RequestBody Map<String, String> request) {
        String secretKey = request.get("secretKey");

        if (!"hostal@admin2024".equals(secretKey)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Invalid secret key"));
        }

        String username = request.get("username");
        String password = request.get("password");

        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Username and password are required"));
        }

        Optional<User> existingUser = userRepository.findByUsername(username);
        if (existingUser.isPresent()) {
            User user = existingUser.get();
            user.setPassword(passwordEncoder.encode(password));
            user.setRole("ADMIN");
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("message", "Existing user role updated to ADMIN successfully"));
        }

        User user = new User(username, passwordEncoder.encode(password), "ADMIN");
        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Admin registered successfully"));
    }

    @PostMapping({"/login", "/login-warden", "/login-admin"})
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");
        String secretKey = request.get("secretKey");

        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Username and password are required"));
        }

        try {
            authManager.authenticate(new UsernamePasswordAuthenticationToken(username, password));
        } catch (BadCredentialsException | UsernameNotFoundException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid username or password"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication failed: " + e.getMessage()));
        }

        User user = userRepository.findByUsername(username).orElse(null);
        if (user != null && ("warden".equalsIgnoreCase(username) || "hostal@admin2024".equals(secretKey)) && !"ADMIN".equalsIgnoreCase(user.getRole())) {
            user.setRole("ADMIN");
            userRepository.save(user);
        }

        String role = (user != null && user.getRole() != null) ? user.getRole() : "RESIDENT";
        if ("warden".equalsIgnoreCase(username) || "WARDEN".equalsIgnoreCase(role)) {
            role = "ADMIN";
        }

        String token = jwtUtil.generateToken(username);
        return ResponseEntity.ok(Map.of("token", token, "username", username, "role", role));
    }

    @PostMapping({"/warden-login", "/admin-login"})
    public ResponseEntity<?> wardenLogin(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");
        String secretKey = request.get("secretKey");

        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Username and password are required"));
        }

        try {
            authManager.authenticate(new UsernamePasswordAuthenticationToken(username, password));
        } catch (BadCredentialsException | UsernameNotFoundException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid username or password"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication failed: " + e.getMessage()));
        }

        User user = userRepository.findByUsername(username).orElse(null);
        if (user != null && ("warden".equalsIgnoreCase(username) || "hostal@admin2024".equals(secretKey))) {
            user.setRole("ADMIN");
            userRepository.save(user);
        }

        if (user == null || (!"ADMIN".equalsIgnoreCase(user.getRole()) && !"WARDEN".equalsIgnoreCase(user.getRole()) && !"warden".equalsIgnoreCase(username))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: Account '" + username + "' is currently '" + (user != null ? user.getRole() : "UNKNOWN") + "'. Pass \"secretKey\": \"hostal@admin2024\" to upgrade it to ADMIN."));
        }

        String token = jwtUtil.generateToken(username);
        return ResponseEntity.ok(Map.of("token", token, "username", username, "role", "ADMIN"));
    }

    @PostMapping("/upgrade-to-admin")
    public ResponseEntity<?> upgradeToAdmin(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String secretKey = request.get("secretKey");

        if (!"hostal@admin2024".equals(secretKey)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Invalid secret key"));
        }

        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "User not found"));
        }

        User user = userOpt.get();
        user.setRole("ADMIN");
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "User " + username + " successfully upgraded to role ADMIN"));
    }
}

