package com.carservice.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.carservice.model.Booking;

public interface BookingRepository extends MongoRepository<Booking, String> {

    List<Booking> findByCustomerId(String customerId);

    List<Booking> findByGarageId(String garageId);
}
