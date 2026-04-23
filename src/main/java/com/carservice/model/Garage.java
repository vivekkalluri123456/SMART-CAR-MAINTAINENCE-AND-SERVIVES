package com.carservice.model;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "garages")
public class Garage {

    @Id
    private String id;

    private String ownerId;
    private String name;
    private String email;
    private String password;
    private String location;
    private String address;
    private String phone;
    private List<String> supportedBrands = new ArrayList<>();
    private List<Worker> workers = new ArrayList<>();
    private int workerCount;

    public Garage() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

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

    public String getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(String ownerId) {
        this.ownerId = ownerId;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public List<String> getSupportedBrands() {
        return supportedBrands;
    }

    public void setSupportedBrands(List<String> supportedBrands) {
        this.supportedBrands = supportedBrands == null ? new ArrayList<>() : new ArrayList<>(supportedBrands);
    }

    public int getWorkerCount() {
        if (workers != null && !workers.isEmpty()) {
            return workers.size();
        }
        return workerCount;
    }

    public void setWorkerCount(int workerCount) {
        this.workerCount = workerCount;
    }

    public List<Worker> getWorkers() {
        return workers;
    }

    public void setWorkers(List<Worker> workers) {
        this.workers = workers == null ? new ArrayList<>() : new ArrayList<>(workers);
        this.workerCount = this.workers.size();
    }

    // Backward compatibility with older frontend/backend naming.
    public List<String> getBrandSpecialties() {
        return getSupportedBrands();
    }

    public void setBrandSpecialties(List<String> brandSpecialties) {
        setSupportedBrands(brandSpecialties);
    }
}
