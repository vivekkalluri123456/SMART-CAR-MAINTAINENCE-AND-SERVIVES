package com.carservice.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.carservice.model.Garage;

public interface GarageRepository extends MongoRepository<Garage, String> {
    Garage findByOwnerId(String ownerId);
    Optional<Garage> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
}
