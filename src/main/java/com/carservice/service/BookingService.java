package com.carservice.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.carservice.dto.BookingRequest;
import com.carservice.model.Booking;
import com.carservice.model.Garage;
import com.carservice.model.User;
import com.carservice.repository.BookingRepository;
import com.carservice.repository.UserRepository;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final GarageService garageService;

    public BookingService(BookingRepository bookingRepository, UserRepository userRepository, GarageService garageService) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.garageService = garageService;
    }

    public Booking createBooking(BookingRequest request) {
        User customer = resolveCustomer(request);
        if (customer == null) {
            throw new IllegalArgumentException("Customer account not found. Please login again.");
        }

        if (isBlank(request.getCarBrand()) || isBlank(request.getCarModel())) {
            throw new IllegalArgumentException("Car brand and model are required.");
        }
        if (request.getServices() == null || request.getServices().isEmpty()) {
            throw new IllegalArgumentException("At least one service is required.");
        }
        if (request.getTotalPrice() <= 0) {
            throw new IllegalArgumentException("Total price must be greater than zero.");
        }

        Garage garage = garageService.getGarageById(request.getGarageId());

        Booking booking = new Booking();
        booking.setBookingCode("BK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        booking.setCustomerId(customer.getId());
        booking.setCustomerName(customer.getName());
        booking.setCustomerEmail(customer.getEmail());
        booking.setCustomerPhone(customer.getPhone());
        booking.setCarBrand(request.getCarBrand());
        booking.setCarModel(request.getCarModel());
        booking.setServices(request.getServices());
        booking.setTotalPrice(request.getTotalPrice());
        booking.setGarageId(garage == null ? "" : garage.getId());
        booking.setGarageName(garage == null ? "Garage not selected" : garage.getName());
        booking.setBookingDate(request.getBookingDate());
        booking.setTimeSlot(request.getTimeSlot());
        booking.setStatus("CONFIRMED");
        booking.setCreatedAt(LocalDateTime.now());
        return bookingRepository.save(booking);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public List<Booking> getBookingsByCustomer(String customerId) {
        return bookingRepository.findByCustomerId(customerId);
    }

    public List<Booking> getBookingsByGarage(String garageId) {
        return bookingRepository.findByGarageId(garageId);
    }

    public void cancelBooking(String id) {
        if (id != null) {
            bookingRepository.deleteById(id);
        }
    }

    private User resolveCustomer(BookingRequest request) {
        if (request == null) {
            return null;
        }

        if (!isBlank(request.getCustomerId())) {
            Optional<User> byId = userRepository.findById(request.getCustomerId().trim());
            if (byId.isPresent()) {
                return byId.get();
            }
        }

        if (!isBlank(request.getCustomerEmail())) {
            return userRepository.findByEmail(request.getCustomerEmail().trim()).orElse(null);
        }

        return null;
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
