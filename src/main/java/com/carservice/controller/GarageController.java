package com.carservice.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.carservice.model.Garage;
import com.carservice.model.Worker;
import com.carservice.repository.GarageRepository;
import com.carservice.service.GarageService;

@RestController
@RequestMapping({"/api/garage", "/api/garages"})
@CrossOrigin
public class GarageController {

    private final GarageRepository garageRepository;
    private final GarageService garageService;

    public GarageController(GarageRepository garageRepository, GarageService garageService) {
        this.garageRepository = garageRepository;
        this.garageService = garageService;
    }

    @GetMapping
    public List<Garage> getAllGarages() {
        return garageService.getAllGarages();
    }

    @GetMapping("/brand/{brand}")
    public List<Garage> getGaragesByBrand(@PathVariable String brand) {
        return garageService.getGaragesByBrand(brand);
    }

    @GetMapping("/{garageId}")
    public ResponseEntity<Garage> getGarage(@PathVariable String garageId) {
        Garage garage = garageService.getGarageById(garageId);
        if (garage == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(garage);
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<Garage> getGarageByOwner(@PathVariable String ownerId) {
        Garage garage = garageRepository.findByOwnerId(ownerId);
        if (garage == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(garage);
    }

    @PostMapping("/createOrUpdate")
    public ResponseEntity<Garage> createOrUpdateGarage(@RequestBody Garage garage, @RequestParam(required = false) String ownerId) {
        if (ownerId != null && !ownerId.isBlank()) {
            garage.setOwnerId(ownerId.trim());
        }
        return ResponseEntity.ok(garageRepository.save(garage));
    }

    @PutMapping("/{garageId}/brands")
    public ResponseEntity<Garage> updateBrands(@PathVariable String garageId, @RequestBody List<String> brands) {
        Garage garage = garageService.getGarageById(garageId);
        if (garage == null) {
            return ResponseEntity.notFound().build();
        }
        garage.setSupportedBrands(brands);
        return ResponseEntity.ok(garageRepository.save(garage));
    }

    @PutMapping("/{garageId}/workers")
    public ResponseEntity<Garage> updateWorkers(@PathVariable String garageId, @RequestBody Map<String, Object> body) {
        Object workersObj = body.get("workers");
        if (!(workersObj instanceof List<?> rawList)) {
            return ResponseEntity.badRequest().build();
        }

        List<Worker> workers = rawList.stream().map(item -> {
            if (!(item instanceof Map<?, ?> map)) {
                return null;
            }
            Worker worker = new Worker();
            worker.setName(stringValue(map.get("name")));
            worker.setRole(stringValue(map.get("role")));
            worker.setExperience(intValue(map.get("experience")));
            worker.setSalary(doubleValue(map.get("salary")));
            return worker;
        }).filter(worker -> worker != null && !worker.getName().isBlank()).toList();

        Garage updated = garageService.updateWorkers(garageId, workers);
        if (updated == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(updated);
    }

    private String stringValue(Object value) {
        return value == null ? "" : String.valueOf(value).trim();
    }

    private int intValue(Object value) {
        if (value instanceof Number number) {
            return Math.max(0, number.intValue());
        }
        try {
            return Math.max(0, Integer.parseInt(stringValue(value)));
        } catch (Exception ex) {
            return 0;
        }
    }

    private double doubleValue(Object value) {
        if (value instanceof Number number) {
            return Math.max(0d, number.doubleValue());
        }
        try {
            return Math.max(0d, Double.parseDouble(stringValue(value)));
        } catch (Exception ex) {
            return 0d;
        }
    }
}
