package com.carservice.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.carservice.model.Garage;
import com.carservice.model.User;
import com.carservice.model.Worker;
import com.carservice.repository.GarageRepository;

@Service
public class GarageService {

	private final GarageRepository garageRepository;

	@Autowired
	public GarageService(GarageRepository garageRepository) {
		this.garageRepository = garageRepository;
	}

	public List<Garage> getAllGarages() {
		return garageRepository.findAll();
	}

	public List<Garage> getGaragesByBrand(String brand) {
		String normalizedBrand = normalize(brand);
		if (normalizedBrand.isBlank()) {
			return getAllGarages();
		}

		List<Garage> matches = new ArrayList<>();
		for (Garage garage : garageRepository.findAll()) {
			if (garage == null || garage.getBrandSpecialties() == null) {
				continue;
			}
			for (String specialty : garage.getSupportedBrands()) {
				if (normalize(specialty).equalsIgnoreCase(normalizedBrand)) {
					matches.add(garage);
					break;
				}
			}
		}
		return matches;
	}

	public Garage getGarageById(String id) {
		if (normalize(id).isBlank()) {
			return null;
		}
		return garageRepository.findById(id).orElse(null);
	}

	public Garage updateWorkerCount(String id, int workerCount) {
		Garage garage = getGarageById(id);
		if (garage == null) {
			return null;
		}
		garage.setWorkerCount(Math.max(workerCount, 0));
		return garageRepository.save(garage);
	}

	public Garage updateWorkers(String id, List<Worker> workers) {
		Garage garage = getGarageById(id);
		if (garage == null) {
			return null;
		}
		garage.setWorkers(workers);
		return garageRepository.save(garage);
	}

	public Garage createGarageForOwner(User owner) {
		Garage garage = new Garage();

		String ownerName = owner == null ? "" : normalize(owner.getName());
		String garageName = owner == null ? "" : normalize(owner.getGarageName());
		List<String> brands = owner == null ? List.of() : owner.getBrandsSupported();

		garage.setOwnerId(owner == null ? "" : normalize(owner.getId()));
		String fallbackName = ownerName.isBlank() ? "My Garage" : ownerName + "'s Garage";
		garage.setName(garageName.isBlank() ? fallbackName : garageName);
		garage.setLocation("Not specified");
		garage.setAddress("Not specified");
		garage.setPhone(owner == null ? "" : normalize(owner.getPhone()));
		garage.setSupportedBrands(brands);
		garage.setWorkers(new ArrayList<>());

		return garageRepository.save(garage);
	}

	private String normalize(String value) {
		return value == null ? "" : value.trim();
	}
}
