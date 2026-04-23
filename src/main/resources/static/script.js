const BRANDS = [
    { name: "BMW", logo: "https://cdn.worldvectorlogo.com/logos/bmw.svg", initials: "BM" },
    { name: "volkswagen", logo: "https://worldvectorlogo.com/logos/volkswagen.svg",initials: "VW"},    
    { name: "Audi", logo: "https://cdn.worldvectorlogo.com/logos/audi-4.svg", initials: "AU" },
    { name: "Mercedes", logo: "https://cdn.worldvectorlogo.com/logos/mercedes-benz-9.svg", initials: "MB" },
    { name: "Toyota", logo: "https://cdn.worldvectorlogo.com/logos/toyota-1.svg", initials: "TY" },
    { name: "Honda", logo: "https://cdn.worldvectorlogo.com/logos/honda-2.svg", initials: "HN" },
    { name: "Hyundai", logo: "https://cdn.worldvectorlogo.com/logos/hyundai.svg", initials: "HY" },
    { name: "Maruti Suzuki", logo: "https://cdn.worldvectorlogo.com/logos/suzuki-6.svg", initials: "MS" },
    { name: "Kia", logo: "https://cdn.worldvectorlogo.com/logos/kia-6.svg", initials: "KA" },
    { name: "Mahindra", logo: "https://cdn.worldvectorlogo.com/logos/mahindra.svg", initials: "MH" },
    { name: "Tata", logo: "https://cdn.worldvectorlogo.com/logos/tata-1.svg", initials: "TA" },
    { name: "Ford", logo: "https://cdn.worldvectorlogo.com/logos/ford-8.svg", initials: "FD" },
    { name: "Skoda", logo: "https://cdn.worldvectorlogo.com/logos/skoda-auto-1.svg", initials: "SK" }
];

const SERVICES = [
    { name: "Basic MineralOil Change", price: 1500, badge: "Engine Care", description: "mineral engine oil and filter review for smooth running." },
    { name: "Ultimate Synthetic Oil Change", price: 4500, badge: "Engine Care", description: "premium synthethic oil offers better protection and longetivity." },
    { name: "essential Service", price: 2500, badge: "Popular", description: "comprehensive inspection including oil change" },
    { name: "Full Service and care report ", price: 12000, badge: "Popular", description: "Complete inspection car and detailed health reports and deep cleaning" },
    { name: "AC Service", price: 999, badge: "Comfort", description: "Cooling, vent and pressure check for better AC output." },
    { name: "Brake Check", price: 1800, badge: "Safety", description: "Brake pad, disc and fluid inspection." },
    { name: "Wheel Alignment", price: 1200, badge: "Tyres", description: "Wheel angle correction for stable steering." },
    { name: "Battery Check", price: 900, badge: "Electrical", description: "Battery health scan with terminal cleaning." },
    { name: "Car Wash", price: 600, badge: "Care", description: "Foam wash and quick interior cleaning." },
    { name: "Engine Diagnostics", price: 2800, badge: "Advanced", description: "Scanner-based error detection and report." },
    { name: "Transmission Service", price: 4000, badge: "Drivetrain", description: "Transmission fluid change and system check." },
    { name: "Suspension Check", price: 2200, badge: "Comfort", description: "Shock absorber and suspension system review." },
    { name: "Exhaust Service", price: 1600, badge: "Emissions", description: "Exhaust system inspection and minor repairs." },
    { name: "Interior Detailing", price: 3500, badge: "Luxury", description: "Deep cleaning of seats, carpets and dashboard." },
    { name: "Exterior Detailing", price: 4000, badge: "Luxury", description: "Polishing, waxing and paint protection." }

];

const THEME_STORAGE_KEY = "carServiceTheme";

const state = {
    selectedBrand: "",
    selectedServices: [],
    selectedGarageId: "",
    registerWorkers: [],
    garageWorkers: []
};

document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page || "";
    applySavedTheme();
    initCommonUI();

    if (page === "login") initLoginPage();
    if (page === "register") initRegisterPage();
    if (page === "dashboard" || page === "booking") initCustomerDashboard();
    if (page === "garage-dashboard") initGarageDashboard();
    if (page === "history") initHistoryPage();
    if (page === "admin") initAdminPage();
    if (page === "index") initLandingPage();
});

function initCommonUI() {
    const user = getCurrentUser();
    const authArea = document.getElementById("navAuthArea");
    const dashboardLink = document.getElementById("dashboardLink");
    const garageLink = document.getElementById("garageLink");

    if (dashboardLink && user?.role === "CUSTOMER") dashboardLink.style.display = "inline-flex";
    if (garageLink && user?.role === "GARAGE") garageLink.style.display = "inline-flex";

    if (authArea) {
        const themeLabel = document.body.classList.contains("light-mode") ? "Dark Mode" : "Light Mode";
        authArea.innerHTML = user
            ? `<button class="theme-toggle" id="themeToggle">${themeLabel}</button><span class="pill">${escapeHtml(user.name)} | ${escapeHtml(user.role)}</span><button class="btn-secondary" id="logoutBtn">Logout</button>`
            : `<button class="theme-toggle" id="themeToggle">${themeLabel}</button><a class="btn-secondary" href="/login.html">Login</a><a class="btn" href="/register.html">Signup</a>`;

        const themeToggle = document.getElementById("themeToggle");
        if (themeToggle) themeToggle.addEventListener("click", toggleTheme);
        const logoutBtn = document.getElementById("logoutBtn");
        if (logoutBtn) logoutBtn.addEventListener("click", logout);
    }
}

function initLandingPage() {
    const currentUser = getCurrentUser();
    const ctaLink = document.getElementById("primaryCta");
    if (!ctaLink) return;

    if (!currentUser) {
        ctaLink.href = "/register.html";
        ctaLink.textContent = "Create Account";
        return;
    }

    ctaLink.href = currentUser.role === "GARAGE" ? "/garage-dashboard.html" : "/dashboard.html";
    ctaLink.textContent = currentUser.role === "GARAGE" ? "Open Garage Dashboard" : "Open Customer Dashboard";
}

function initLoginPage() {
    document.getElementById("loginForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        const message = document.getElementById("loginMessage");

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: document.getElementById("loginEmail").value,
                    password: document.getElementById("loginPassword").value
                })
            });

            const data = await response.json();
            if (!response.ok || !data.success) {
                showMessage(message, data.message || "Login failed.", "error");
                return;
            }

            setCurrentUser(data.user);
            showMessage(message, "Login successful. Redirecting...", "success");
            redirectByRole(data.user.role);
        } catch (error) {
            showMessage(message, "Unable to connect to server.", "error");
        }
    });
}

function initRegisterPage() {
    const roleTiles = Array.from(document.querySelectorAll(".role-tile"));
    const garageFields = document.getElementById("garageFields");
    const brandContainer = document.getElementById("garageBrandChecks");
    const selectedBrandsPreview = document.getElementById("selectedBrandsPreview");
    const addWorkerBtn = document.getElementById("addWorkerBtn");

    brandContainer.innerHTML = BRANDS.map((brand) => `
        <label class="choice-tile">
            <input type="checkbox" value="${brand.name}">
            <strong>${brand.name}</strong>
            <div class="muted">Supported brand</div>
        </label>
    `).join("");
    state.registerWorkers = [];
    renderRegisterWorkers();
    if (addWorkerBtn) {
        addWorkerBtn.addEventListener("click", () => addWorker("register"));
    }
    brandContainer.querySelectorAll("input[type='checkbox']").forEach((checkbox) => {
        checkbox.addEventListener("change", () => updateSelectedBrandsPreview(selectedBrandsPreview, brandContainer));
    });
    updateSelectedBrandsPreview(selectedBrandsPreview, brandContainer);

    roleTiles.forEach((tile) => {
        tile.addEventListener("click", () => {
            roleTiles.forEach((item) => item.classList.remove("active"));
            tile.classList.add("active");
            document.getElementById("selectedRole").value = tile.dataset.role;
            garageFields.style.display = tile.dataset.role === "GARAGE" ? "grid" : "none";
        });
    });

    document.getElementById("registerForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        const selectedRole = document.getElementById("selectedRole").value;
        const message = document.getElementById("registerMessage");
        const selectedBrands = Array.from(brandContainer.querySelectorAll("input:checked")).map((input) => input.value);
        const garageAddress = document.getElementById("garageAddress").value.trim();
        const inferredGarageIntent = Boolean(
            document.getElementById("garageName").value.trim() ||
            garageAddress ||
            selectedBrands.length ||
            state.registerWorkers.length
        );
        const role = selectedRole === "GARAGE" || inferredGarageIntent ? "GARAGE" : "CUSTOMER";

        if (role === "GARAGE" && selectedBrands.length === 0) {
            showMessage(message, "Please select at least one supported brand.", "error");
            return;
        }
        if (role === "GARAGE" && !garageAddress) {
            showMessage(message, "Garage address is required.", "error");
            return;
        }
        if (role === "GARAGE") {
            const validation = validateWorkers(state.registerWorkers, "register");
            if (!validation.valid) {
                showMessage(message, validation.message, "error");
                return;
            }
        }

        try {
            const response = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: document.getElementById("registerName").value,
                    email: document.getElementById("registerEmail").value,
                    password: document.getElementById("registerPassword").value,
                    phone: document.getElementById("registerPhone").value,
                    role,
                    garageName: role === "GARAGE" ? document.getElementById("garageName").value : "",
                    address: role === "GARAGE" ? garageAddress : "",
                    supportedBrands: role === "GARAGE" ? selectedBrands : [],
                    brandsSupported: role === "GARAGE" ? selectedBrands : [],
                    workers: role === "GARAGE" ? state.registerWorkers : []
                })
            });

            const data = await response.json();
            if (!response.ok || !data.success) {
                showMessage(message, data.message || "Signup failed.", "error");
                return;
            }

            setCurrentUser(data.user);
            showMessage(message, "Signup successful. Redirecting...", "success");
            redirectByRole(data.user.role);
        } catch (error) {
            showMessage(message, "Unable to connect to server.", "error");
        }
    });
}

async function initCustomerDashboard() {
    const user = protectPage("CUSTOMER");
    if (!user) return;

    document.getElementById("customerName").textContent = user.name;
    document.getElementById("customerMeta").textContent = `${user.email} | ${user.phone || "No phone added yet"}`;

    renderBrandCards();
    renderServiceCards();
    renderCart();
    setTodayAsMinDate("bookingDate");

    document.getElementById("bookingForm").addEventListener("submit", submitBooking);
    await loadCustomerHistory(user.id);
}

async function initGarageDashboard() {
    const user = protectPage("GARAGE");
    if (!user) return;

    const garageId = await resolveGarageIdForUser(user);
    if (!garageId) {
        document.getElementById("garageSummary").innerHTML = `<div class="empty">Garage details not found for this account.</div>`;
        showMessage(document.getElementById("workerMessage"), "Garage account is missing garage details. Please login again or contact admin.", "error");
        return;
    }

    document.getElementById("garageOwnerName").textContent = user.name;
    document.getElementById("garageOwnerMeta").textContent = `${user.garageName || "Garage"} | ${user.email}`;

    await loadGarageDetails(garageId);
    await loadGarageBookings(garageId);
    state.garageWorkers = [];
    renderGarageWorkers();

    document.getElementById("workerForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        const validation = validateWorkers(state.garageWorkers, "garage");
        if (!validation.valid) {
            showMessage(document.getElementById("workerMessage"), validation.message, "error");
            return;
        }

        const response = await fetch(`/api/garages/${garageId}/workers`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ workers: state.garageWorkers })
        });

        if (response.ok) {
            const garage = await response.json();
            renderGarageSummary(garage);
            state.garageWorkers = Array.isArray(garage.workers) ? garage.workers : [];
            renderGarageWorkers();
            showMessage(document.getElementById("workerMessage"), "Workers updated.", "success");
        } else {
            showMessage(document.getElementById("workerMessage"), "Unable to update workers list.", "error");
        }
    });

    const addGarageWorkerBtn = document.getElementById("addGarageWorkerBtn");
    if (addGarageWorkerBtn) {
        addGarageWorkerBtn.addEventListener("click", () => addWorker("garage"));
    }
}

async function initHistoryPage() {
    const user = protectPage("CUSTOMER");
    if (!user) return;
    document.getElementById("historyUserName").textContent = user.name;
    await loadCustomerHistory(user.id, true);
}

function initAdminPage() {
    const user = getCurrentUser();
    const message = document.getElementById("adminMessage");
    if (!user) {
        message.innerHTML = `Please <a href="/login.html">login</a> first.`;
        return;
    }
    if (user.role === "GARAGE") {
        window.location.href = "/garage-dashboard.html";
        return;
    }
    message.textContent = "This project uses the Garage Dashboard for workshop management. Open it with a garage account.";
}

function renderBrandCards() {
    const container = document.getElementById("brandGrid");
    container.innerHTML = BRANDS.map((brand) => `
        <div class="brand-card" data-brand="${brand.name}">
            <img src="${brand.logo}" alt="${brand.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='grid';">
            <div class="brand-fallback-logo" style="display:none;">${brand.initials}</div>
            <strong>${brand.name}</strong>
        </div>
    `).join("");

    container.querySelectorAll(".brand-card").forEach((card) => {
        card.addEventListener("click", async () => {
            container.querySelectorAll(".brand-card").forEach((item) => item.classList.remove("selected"));
            card.classList.add("selected");
            state.selectedBrand = card.dataset.brand;
            state.selectedGarageId = "";
            document.getElementById("selectedBrandLabel").textContent = state.selectedBrand;
            setTextIfExists("summaryBrand", state.selectedBrand);
            setTextIfExists("summaryGarage", "Select garage");
            await loadGaragesForBrand(state.selectedBrand);
        });
    });
}

function renderServiceCards() {
    const container = document.getElementById("serviceGrid");
    container.innerHTML = SERVICES.map((service) => `
        <div class="service-card" data-service="${service.name}">
            <div class="row" style="justify-content: space-between; align-items: start;">
                <div>
                    <h3>${service.name}</h3>
                    <div class="tag">${service.badge}</div>
                </div>
                <div class="price">Rs ${service.price}</div>
            </div>
            <p class="muted">${service.description}</p>
        </div>
    `).join("");

    container.querySelectorAll(".service-card").forEach((card) => {
        card.addEventListener("click", () => {
            const serviceName = card.dataset.service;
            const existing = state.selectedServices.find((service) => service.name === serviceName);
            if (existing) {
                state.selectedServices = state.selectedServices.filter((service) => service.name !== serviceName);
                card.classList.remove("selected");
            } else {
                const service = SERVICES.find((item) => item.name === serviceName);
                state.selectedServices.push(service);
                card.classList.add("selected");
            }
            renderCart();
        });
    });
}

function renderCart() {
    const list = document.getElementById("selectedServicesList");
    if (!list) return;

    const total = state.selectedServices.reduce((sum, service) => sum + service.price, 0);
    list.innerHTML = state.selectedServices.length === 0
        ? `<div class="empty">No services selected yet.</div>`
        : state.selectedServices.map((service) => `
            <div class="list-item row" style="justify-content: space-between;">
                <span>${service.name}</span>
                <strong>Rs ${service.price}</strong>
            </div>
        `).join("");

    const totalNode = document.getElementById("totalPrice");
    if (totalNode) totalNode.textContent = `Rs ${total}`;
}

async function loadGaragesForBrand(brand) {
    const container = document.getElementById("garageGrid");
    container.innerHTML = `<div class="empty">Loading garages for ${escapeHtml(brand)}...</div>`;

    try {
        const response = await fetch(`/api/garages/brand/${encodeURIComponent(brand)}`);
        const garages = await response.json();

        if (!Array.isArray(garages) || garages.length === 0) {
            container.innerHTML = `<div class="empty">No garages available right now.</div>`;
            return;
        }

        container.innerHTML = garages.map((garage) => `
            <div class="garage-card" data-garage-id="${garage.id}">
                <h3>${garage.name}</h3>
                <p class="muted">${garage.location} | ${garage.address}</p>
                <div class="pill-row">${(garage.supportedBrands || garage.brandSpecialties || []).map((item) => `<span class="pill">${item}</span>`).join("")}</div>
                <p class="muted">Workers available: ${(garage.workers || []).length || garage.workerCount || 0}</p>
            </div>
        `).join("");

        container.querySelectorAll(".garage-card").forEach((card, index) => {
            card.addEventListener("click", () => selectGarage(card));
            if (index === 0) selectGarage(card);
        });
    } catch (error) {
        container.innerHTML = `<div class="empty">Unable to load garages right now.</div>`;
    }
}

function selectGarage(card) {
    document.querySelectorAll(".garage-card").forEach((item) => item.classList.remove("selected"));
    card.classList.add("selected");
    state.selectedGarageId = card.dataset.garageId;
    const garageName = card.querySelector("h3").textContent;
    document.getElementById("selectedGarageLabel").textContent = garageName;
    setTextIfExists("summaryGarage", garageName);
}

async function submitBooking(event) {
    event.preventDefault();
    const user = getCurrentUser();
    const message = document.getElementById("bookingMessage");

    if (!user || !user.id) {
        showMessage(message, "Session expired. Please login again.", "error");
        return;
    }
    if (!state.selectedBrand) {
        showMessage(message, "Please select a car logo first.", "error");
        return;
    }
    if (state.selectedServices.length === 0) {
        showMessage(message, "Please add at least one service to the cart.", "error");
        return;
    }
    if (!state.selectedGarageId) {
        showMessage(message, "Please choose a company garage.", "error");
        return;
    }

    try {
        const response = await fetch("/api/bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customerId: user.id,
                customerEmail: user.email || "",
                carBrand: state.selectedBrand,
                carModel: document.getElementById("carModel").value,
                services: state.selectedServices.map((service) => service.name),
                totalPrice: state.selectedServices.reduce((sum, service) => sum + service.price, 0),
                garageId: state.selectedGarageId,
                bookingDate: document.getElementById("bookingDate").value,
                timeSlot: document.getElementById("timeSlot").value
            })
        });

        if (!response.ok) {
            let errMessage = "Booking failed. Please try again.";
            try {
                const err = await response.json();
                if (err?.message) errMessage = err.message;
            } catch (ignore) {}
            showMessage(message, errMessage, "error");
            return;
        }

        const booking = await response.json();
        showMessage(message, `Booking confirmed with code ${booking.bookingCode}.`, "success");
        document.getElementById("bookingForm").reset();
        state.selectedBrand = "";
        state.selectedServices = [];
        state.selectedGarageId = "";
        document.getElementById("selectedBrandLabel").textContent = "Not selected";
        document.getElementById("selectedGarageLabel").textContent = "Not selected";
        setTextIfExists("summaryBrand", "Select logo");
        setTextIfExists("summaryGarage", "Select garage");
        document.getElementById("garageGrid").innerHTML = `<div class="empty">Select a company to view its garages.</div>`;
        renderBrandCards();
        renderServiceCards();
        renderCart();
        await loadCustomerHistory(user.id);
    } catch (error) {
        showMessage(message, "Unable to connect to server.", "error");
    }
}

async function loadCustomerHistory(userId, historyOnly = false) {
    const container = historyOnly ? document.getElementById("historyGrid") : document.getElementById("historyPreview");
    try {
        const response = await fetch(`/api/bookings/customer/${userId}`);
        const bookings = await response.json();

        if (!Array.isArray(bookings) || bookings.length === 0) {
            container.innerHTML = `<div class="empty">No bookings yet. Your service history will appear here.</div>`;
            return;
        }

        container.innerHTML = bookings.slice().reverse().map((booking) => `
            <div class="history-card">
                <div class="row" style="justify-content: space-between;">
                    <h3>${booking.bookingCode}</h3>
                    <span class="pill">${booking.status}</span>
                </div>
                <p class="muted">${booking.carBrand} ${booking.carModel} | ${booking.garageName}</p>
                <div class="pill-row">${(booking.services || []).map((service) => `<span class="pill">${service}</span>`).join("")}</div>
                <p class="muted">Date: ${booking.bookingDate} | ${booking.timeSlot}</p>
                <div class="row" style="justify-content: space-between;">
                    <strong>Rs ${booking.totalPrice}</strong>
                    <button class="btn-danger" data-booking-id="${booking.id}">Cancel</button>
                </div>
            </div>
        `).join("");

        container.querySelectorAll(".btn-danger").forEach((button) => {
            button.addEventListener("click", async () => {
                await fetch(`/api/bookings/${button.dataset.bookingId}`, { method: "DELETE" });
                await loadCustomerHistory(userId, historyOnly);
            });
        });
    } catch (error) {
        container.innerHTML = `<div class="empty">Unable to load booking history.</div>`;
    }
}

async function loadGarageDetails(garageId) {
    const response = await fetch(`/api/garages/${garageId}`);
    if (!response.ok) {
        document.getElementById("garageSummary").innerHTML = `<div class="empty">Garage details not found.</div>`;
        return;
    }
    renderGarageSummary(await response.json());
}

function renderGarageSummary(garage) {
    const brands = garage.supportedBrands || garage.brandSpecialties || [];
    const workers = garage.workers || [];
    document.getElementById("garageSummary").innerHTML = `
        <div class="metric"><span class="muted">Garage Name</span><strong>${garage.name}</strong></div>
        <div class="metric"><span class="muted">Address</span><strong>${garage.address || "-"}</strong></div>
        <div class="metric"><span class="muted">Workers</span><strong>${workers.length || garage.workerCount || 0}</strong></div>
        <div class="metric"><span class="muted">Brands</span><strong>${brands.join(", ") || "-"}</strong></div>
    `;
    state.garageWorkers = Array.isArray(workers) ? workers : [];
    renderGarageWorkers();
}

async function loadGarageBookings(garageId) {
    const response = await fetch(`/api/bookings/garage/${garageId}`);
    const bookings = response.ok ? await response.json() : [];
    const tableBody = document.getElementById("garageBookingsBody");

    if (!Array.isArray(bookings) || bookings.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" class="muted">No bookings available yet.</td></tr>`;
        return;
    }

    tableBody.innerHTML = bookings.slice().reverse().map((booking) => `
        <tr>
            <td>${booking.bookingCode}</td>
            <td>${booking.customerName}<br><span class="muted">${booking.customerEmail}</span></td>
            <td>${booking.customerPhone || "-"}</td>
            <td>${booking.carBrand} ${booking.carModel}</td>
            <td>${(booking.services || []).join(", ")}</td>
            <td>${booking.bookingDate}<br><span class="muted">${booking.timeSlot}</span></td>
        </tr>
    `).join("");

    document.getElementById("garageBookingCount").textContent = bookings.length;
}

function addWorker(target) {
    const worker = { name: "", role: "", experience: 0, salary: 0 };
    if (target === "register") {
        state.registerWorkers.push(worker);
        renderRegisterWorkers();
        return;
    }
    state.garageWorkers.push(worker);
    renderGarageWorkers();
}

function removeWorker(index, target) {
    if (target === "register") {
        state.registerWorkers = state.registerWorkers.filter((_, itemIndex) => itemIndex !== index);
        renderRegisterWorkers();
        return;
    }
    state.garageWorkers = state.garageWorkers.filter((_, itemIndex) => itemIndex !== index);
    renderGarageWorkers();
}

function renderRegisterWorkers() {
    const container = document.getElementById("registerWorkersList");
    if (!container) return;
    renderWorkerList(container, state.registerWorkers, "register");
}

function renderGarageWorkers() {
    const container = document.getElementById("garageWorkersList");
    if (!container) return;
    renderWorkerList(container, state.garageWorkers, "garage");
}

function renderWorkerList(container, workers, target) {
    if (!workers.length) {
        container.innerHTML = `<div class="empty">No workers added yet.</div>`;
        return;
    }

    container.innerHTML = workers.map((worker, index) => `
        <div class="worker-item">
            <div class="form-grid">
                <div class="field">
                    <label>Worker Name</label>
                    <input data-target="${target}" data-index="${index}" data-field="name" value="${escapeHtml(worker.name)}" placeholder="Worker name">
                </div>
                <div class="field">
                    <label>Work Type</label>
                    <input data-target="${target}" data-index="${index}" data-field="role" value="${escapeHtml(worker.role)}" placeholder="Mechanic, Electrician...">
                </div>
                <div class="field">
                    <label>Experience (Years)</label>
                    <input type="number" min="0" data-target="${target}" data-index="${index}" data-field="experience" value="${worker.experience ?? 0}">
                </div>
                <div class="field">
                    <label>Salary</label>
                    <input type="number" min="0" step="0.01" data-target="${target}" data-index="${index}" data-field="salary" value="${worker.salary ?? 0}">
                </div>
            </div>
            <div class="row" style="justify-content:flex-end; margin-top:10px;">
                <button type="button" class="btn-danger" data-remove-worker="${index}" data-target="${target}">Remove</button>
            </div>
        </div>
    `).join("");

    container.querySelectorAll("input[data-field]").forEach((input) => {
        input.addEventListener("input", () => {
            const index = Number(input.dataset.index);
            const field = input.dataset.field;
            const group = input.dataset.target === "register" ? state.registerWorkers : state.garageWorkers;
            if (!group[index]) return;
            input.classList.remove("worker-field-error");

            if (field === "experience") {
                group[index][field] = Math.max(0, Number(input.value || 0));
            } else if (field === "salary") {
                group[index][field] = Math.max(0, Number(input.value || 0));
            } else {
                group[index][field] = input.value;
            }
        });
    });

    container.querySelectorAll("button[data-remove-worker]").forEach((button) => {
        button.addEventListener("click", () => {
            removeWorker(Number(button.dataset.removeWorker), button.dataset.target);
        });
    });
}

function applySavedTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
    }
}

function toggleTheme() {
    document.body.classList.toggle("light-mode");
    localStorage.setItem(THEME_STORAGE_KEY, document.body.classList.contains("light-mode") ? "light" : "dark");
    initCommonUI();
}

function updateSelectedBrandsPreview(node, container) {
    if (!node || !container) return;
    const selected = Array.from(container.querySelectorAll("input:checked")).map((item) => item.value);
    node.textContent = selected.length ? `Selected brands: ${selected.join(", ")}` : "Selected brands: none";
}

async function resolveGarageIdForUser(user) {
    if (!user) return "";
    if (user.garageId) return user.garageId;

    try {
        const response = await fetch(`/api/garages/owner/${user.id}`);
        if (!response.ok) return "";
        const garage = await response.json();
        if (!garage?.id) return "";

        const updatedUser = { ...user, garageId: garage.id, garageName: garage.name || user.garageName };
        setCurrentUser(updatedUser);
        return garage.id;
    } catch (error) {
        return "";
    }
}

function validateWorkers(workers, target) {
    clearWorkerValidation(target);
    const issues = [];

    workers.forEach((worker, index) => {
        if (!String(worker.name || "").trim()) {
            issues.push({ index, field: "name", message: "Worker name is required." });
        }
        if (!String(worker.role || "").trim()) {
            issues.push({ index, field: "role", message: "Worker work type is required." });
        }

        const experience = Number(worker.experience);
        if (!Number.isFinite(experience) || experience < 0) {
            issues.push({ index, field: "experience", message: "Experience must be 0 or more." });
        }

        const salary = Number(worker.salary);
        if (!Number.isFinite(salary) || salary < 0) {
            issues.push({ index, field: "salary", message: "Salary must be 0 or more." });
        }
    });

    issues.forEach((issue) => markWorkerFieldInvalid(target, issue.index, issue.field));
    if (issues.length === 0) {
        return { valid: true, message: "" };
    }

    return { valid: false, message: `Please fix worker row ${issues[0].index + 1}: ${issues[0].message}` };
}

function clearWorkerValidation(target) {
    document.querySelectorAll(`input[data-target="${target}"]`).forEach((input) => {
        input.classList.remove("worker-field-error");
    });
}

function markWorkerFieldInvalid(target, index, field) {
    const selector = `input[data-target="${target}"][data-index="${index}"][data-field="${field}"]`;
    const fieldNode = document.querySelector(selector);
    if (fieldNode) {
        fieldNode.classList.add("worker-field-error");
    }
}

function protectPage(requiredRole) {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = "/login.html";
        return null;
    }
    if (requiredRole && user.role !== requiredRole) {
        redirectByRole(user.role);
        return null;
    }
    return user;
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem("carServiceUser") || "null");
    } catch (error) {
        return null;
    }
}

function setCurrentUser(user) {
    localStorage.setItem("carServiceUser", JSON.stringify(user));
}

function logout() {
    localStorage.removeItem("carServiceUser");
    window.location.href = "/index.html";
}

function redirectByRole(role) {
    setTimeout(() => {
        window.location.href = role === "GARAGE" ? "/garage-dashboard.html" : "/dashboard.html";
    }, 700);
}

function showMessage(element, text, type) {
    element.textContent = text;
    element.className = `message ${type}`;
}

function setTodayAsMinDate(id) {
    const field = document.getElementById(id);
    if (!field) return;
    field.min = new Date().toISOString().split("T")[0];
}

function setTextIfExists(id, text) {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
}

function escapeHtml(value) {
    return String(value || "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}
