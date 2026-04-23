package com.carservice.dto;

import java.util.ArrayList;
import java.util.List;

import com.carservice.model.Worker;

public class SignupRequest {

    private String name;
    private String email;
    private String password;
    private String phone;
    private String role;
    private String garageName;
    private String address;
    private List<String> supportedBrands = new ArrayList<>();
    private List<Worker> workers = new ArrayList<>();
    private List<String> brandsSupported = new ArrayList<>();

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getGarageName() {
        return garageName;
    }

    public void setGarageName(String garageName) {
        this.garageName = garageName;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public List<String> getSupportedBrands() {
        if (!supportedBrands.isEmpty()) {
            return supportedBrands;
        }
        return brandsSupported;
    }

    public void setSupportedBrands(List<String> supportedBrands) {
        this.supportedBrands = supportedBrands == null ? new ArrayList<>() : new ArrayList<>(supportedBrands);
    }

    public List<Worker> getWorkers() {
        return workers;
    }

    public void setWorkers(List<Worker> workers) {
        this.workers = workers == null ? new ArrayList<>() : new ArrayList<>(workers);
    }

    // Backward compatibility with legacy request payload key: brandsSupported
    public List<String> getBrandsSupported() {
        if (!brandsSupported.isEmpty()) {
            return brandsSupported;
        }
        return supportedBrands;
    }

    public void setBrandsSupported(List<String> brandsSupported) {
        this.brandsSupported = brandsSupported == null ? new ArrayList<>() : new ArrayList<>(brandsSupported);
    }
}
