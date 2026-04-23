package com.carservice.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.carservice.dto.SignupRequest;
import com.carservice.model.Garage;
import com.carservice.model.User;
import com.carservice.repository.GarageRepository;
import com.carservice.repository.UserRepository;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    private final UserRepository userRepository;
    private final GarageRepository garageRepository;

    public AuthController(UserRepository userRepository, GarageRepository garageRepository) {
        this.userRepository = userRepository;
        this.garageRepository = garageRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = normalize(body.get("email")).toLowerCase(Locale.ROOT);
        String password = normalize(body.get("password"));

        User customer = userRepository.findByEmail(email).orElse(null);
        if (customer != null && "CUSTOMER".equals(normalizeRole(customer.getRole()))) {
            if (!passwordMatches(customer.getPassword(), password)) {
                return ResponseEntity.ok(Map.of("success", false, "message", "Invalid password"));
            }
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Login successful",
                "user", buildCustomerResponse(customer)
            ));
        }

        if (customer != null && "GARAGE".equals(normalizeRole(customer.getRole()))) {
            if (!passwordMatches(customer.getPassword(), password)) {
                return ResponseEntity.ok(Map.of("success", false, "message", "Invalid password"));
            }
            Garage legacyGarage = null;
            if (!normalize(customer.getGarageId()).isBlank()) {
                legacyGarage = garageRepository.findById(customer.getGarageId()).orElse(null);
            }
            if (legacyGarage == null) {
                legacyGarage = garageRepository.findByOwnerId(customer.getId());
            }
            if (legacyGarage != null) {
                if (normalize(legacyGarage.getEmail()).isBlank()) {
                    legacyGarage.setEmail(customer.getEmail());
                }
                if (normalize(legacyGarage.getPassword()).isBlank()) {
                    legacyGarage.setPassword(customer.getPassword());
                }
                if (normalize(legacyGarage.getPhone()).isBlank()) {
                    legacyGarage.setPhone(customer.getPhone());
                }
                legacyGarage = garageRepository.save(legacyGarage);
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Login successful",
                    "user", buildGarageResponse(legacyGarage)
                ));
            }
        }

        Garage garage = garageRepository.findByEmailIgnoreCase(email).orElse(null);
        if (garage != null) {
            if (!passwordMatches(garage.getPassword(), password)) {
                return ResponseEntity.ok(Map.of("success", false, "message", "Invalid password"));
            }
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Login successful",
                "user", buildGarageResponse(garage)
            ));
        }

        return ResponseEntity.ok(Map.of("success", false, "message", "Account not found"));
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody SignupRequest request) {
        String email = normalize(request.getEmail()).toLowerCase(Locale.ROOT);
        String name = normalize(request.getName());
        String password = normalize(request.getPassword());
        String phone = normalize(request.getPhone());

        if (email.isBlank() || name.isBlank() || password.isBlank()) {
            return ResponseEntity.ok(Map.of("success", false, "message", "Name, email and password are required"));
        }

        String normalizedRole = normalizeRole(request.getRole());
        boolean isGarageSignup = "GARAGE".equals(normalizedRole) || hasGarageIntent(request);

        if (isGarageSignup) {
            String address = normalize(request.getAddress());
            if (address.isBlank()) {
                return ResponseEntity.ok(Map.of("success", false, "message", "Garage address is required"));
            }
            if (garageRepository.existsByEmailIgnoreCase(email) || userRepository.existsByEmail(email)) {
                return ResponseEntity.ok(Map.of("success", false, "message", "Email already exists"));
            }

            Garage garage = new Garage();
            garage.setName(normalize(request.getGarageName()).isBlank() ? name + "'s Garage" : normalize(request.getGarageName()));
            garage.setEmail(email);
            garage.setPassword(password);
            garage.setPhone(phone);
            garage.setAddress(address);
            garage.setLocation("Not specified");
            garage.setSupportedBrands(cleanBrands(request.getSupportedBrands()));
            garage.setWorkers(request.getWorkers());
            garage = garageRepository.save(garage);
            garage.setOwnerId(garage.getId());
            garage = garageRepository.save(garage);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Signup successful",
                "user", buildGarageResponse(garage)
            ));
        }

        if (userRepository.existsByEmail(email) || garageRepository.existsByEmailIgnoreCase(email)) {
            return ResponseEntity.ok(Map.of("success", false, "message", "Email already exists"));
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(password);
        user.setPhone(phone);
        user.setRole("CUSTOMER");
        user = userRepository.save(user);

        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Signup successful",
            "user", buildCustomerResponse(user)
        ));
    }

    private Map<String, Object> buildCustomerResponse(User user) {
        Map<String, Object> userMap = new HashMap<>();
        userMap.put("id", user.getId());
        userMap.put("name", user.getName());
        userMap.put("email", user.getEmail());
        userMap.put("phone", user.getPhone());
        userMap.put("role", "CUSTOMER");
        userMap.put("garageId", user.getGarageId());
        userMap.put("garageName", user.getGarageName());
        userMap.put("brandsSupported", user.getBrandsSupported());
        userMap.put("supportedBrands", user.getBrandsSupported());
        return userMap;
    }

    private Map<String, Object> buildGarageResponse(Garage garage) {
        Map<String, Object> userMap = new HashMap<>();
        userMap.put("id", garage.getId());
        userMap.put("name", normalize(garage.getName()));
        userMap.put("email", normalize(garage.getEmail()));
        userMap.put("phone", normalize(garage.getPhone()));
        userMap.put("role", "GARAGE");
        userMap.put("garageId", garage.getId());
        userMap.put("garageName", garage.getName());
        userMap.put("brandsSupported", garage.getSupportedBrands());
        userMap.put("supportedBrands", garage.getSupportedBrands());
        userMap.put("workers", garage.getWorkers());
        userMap.put("address", garage.getAddress());
        return userMap;
    }

    private boolean passwordMatches(String stored, String input) {
        String storedNormalized = normalize(stored);
        return !storedNormalized.isBlank() && storedNormalized.equals(input);
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim();
    }

    private String normalizeRole(String role) {
        return "GARAGE".equalsIgnoreCase(normalize(role)) ? "GARAGE" : "CUSTOMER";
    }

    private boolean hasGarageIntent(SignupRequest request) {
        if (request == null) {
            return false;
        }
        if (!normalize(request.getGarageName()).isBlank()) {
            return true;
        }
        if (!normalize(request.getAddress()).isBlank()) {
            return true;
        }
        if (request.getSupportedBrands() != null && !request.getSupportedBrands().isEmpty()) {
            return true;
        }
        return request.getWorkers() != null && !request.getWorkers().isEmpty();
    }

    private List<String> cleanBrands(List<String> brands) {
        if (brands == null) {
            return List.of();
        }
        return brands.stream()
            .map(this::normalize)
            .filter(value -> !value.isBlank())
            .distinct()
            .toList();
    }
}
