
// =====================================================
// BUS TRAVEL BOOKING MANAGEMENT SYSTEM
// Complete Dashboard JavaScript
// =====================================================

const API_URL = "/api/v1/bus-bookings";

let currentBus = null;
let selectedSeatNumber = null;
let originalFare = 0;
let discountedFareValue = 0;


// =====================================================
// COMMON HELPER FUNCTIONS
// =====================================================

function getElement(id) {
    return document.getElementById(id);
}

function getValue(id) {
    const element = getElement(id);
    return element ? element.value.trim() : "";
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function showMessage(id, message, type = "success") {
    const element = getElement(id);

    if (!element) return;

    element.className = type === "error"
        ? "text-danger mt-3"
        : "text-success mt-3";

    element.textContent = message;
}

async function apiFetch(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...(options.headers || {})
        }
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Request failed: ${response.status}`);
    }

    if (response.status === 204) return null;

    const text = await response.text();

    return text ? JSON.parse(text) : null;
}

function updatePaymentAmount() {
    const fare = discountedFareValue > 0
        ? discountedFareValue
        : Number(getValue("ticketFare") || 0);

    const paymentAmount = getElement("paymentAmount");

    if (paymentAmount) {
        paymentAmount.value = fare;
    }
}


// =====================================================
// DASHBOARD NAVIGATION
// =====================================================

function navigateToPage(pageId) {
    if (typeof window.showPage === "function") {
        window.showPage(pageId);
    }
}


// =====================================================
// BOOKING MANAGEMENT
// =====================================================

async function loadBookings() {
    const table = getElement("bookingTable");

    if (!table) return;

    table.innerHTML = `
        <tr>
            <td colspan="9" class="text-center">Loading bookings...</td>
        </tr>
    `;

    try {
        const bookings = await apiFetch(API_URL);

        table.innerHTML = "";

        if (!Array.isArray(bookings) || bookings.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center">
                        No bookings found.
                    </td>
                </tr>
            `;
            return;
        }

        bookings.forEach(booking => {
            const id = booking.bookingId ?? booking.id;

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHtml(id)}</td>
                <td>${escapeHtml(booking.passengerName)}</td>
                <td>${escapeHtml(booking.busNumber)}</td>
                <td>${escapeHtml(booking.source)}</td>
                <td>${escapeHtml(booking.destination)}</td>
                <td>${escapeHtml(booking.travelDate)}</td>
                <td>${escapeHtml(booking.seatNumber)}</td>
                <td>₹${escapeHtml(booking.ticketFare)}</td>
                <td>
                    <button type="button"
                        class="btn btn-sm btn-warning me-1"
                        onclick="editBooking(${Number(id)})">
                        Edit
                    </button>

                    <button type="button"
                        class="btn btn-sm btn-danger"
                        onclick="deleteBooking(${Number(id)})">
                        Delete
                    </button>
                </td>
            `;

            table.appendChild(row);
        });

    } catch (error) {
        console.error("Booking loading error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="9" class="text-danger text-center">
                    Unable to load bookings.
                </td>
            </tr>
        `;
    }
}


// SAVE OR UPDATE BOOKING

const bookingForm = getElement("bookingForm");

if (bookingForm) {
    bookingForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const bookingId = getValue("bookingId");

        const booking = {
            passengerName: getValue("passengerName"),
            busNumber: getValue("busNumber"),
            source: getValue("source"),
            destination: getValue("destination"),
            travelDate: getValue("travelDate"),
            seatNumber: getValue("seatNumber"),
            ticketFare: Number(getValue("ticketFare"))
        };

        try {
            const url = bookingId
                ? `${API_URL}/${bookingId}`
                : API_URL;

            await apiFetch(url, {
                method: bookingId ? "PUT" : "POST",
                body: JSON.stringify(booking)
            });

            alert(bookingId
                ? "Booking updated successfully!"
                : "Booking saved successfully!");

            bookingForm.reset();

            const idField = getElement("bookingId");
            if (idField) idField.value = "";

            originalFare = 0;
            discountedFareValue = 0;

            updatePaymentAmount();

            await loadBookings();

        } catch (error) {
            console.error("Booking save error:", error);
            alert("Unable to save booking: " + error.message);
        }
    });
}


// EDIT BOOKING

async function editBooking(id) {
    try {
        const booking = await apiFetch(`${API_URL}/${id}`);

        const fields = {
            bookingId: booking.bookingId ?? booking.id,
            passengerName: booking.passengerName,
            busNumber: booking.busNumber,
            source: booking.source,
            destination: booking.destination,
            travelDate: booking.travelDate,
            seatNumber: booking.seatNumber,
            ticketFare: booking.ticketFare
        };

        Object.entries(fields).forEach(([key, value]) => {
            const element = getElement(key);
            if (element) element.value = value ?? "";
        });

        originalFare = Number(booking.ticketFare || 0);
        discountedFareValue = 0;

        updatePaymentAmount();
        navigateToPage("bookings");

    } catch (error) {
        console.error("Edit booking error:", error);
        alert("Unable to load booking details: " + error.message);
    }
}


// DELETE BOOKING

async function deleteBooking(id) {
    if (!confirm("Are you sure you want to delete this booking?")) {
        return;
    }

    try {
        await apiFetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        alert("Booking deleted successfully!");

        await loadBookings();

    } catch (error) {
        console.error("Delete booking error:", error);
        alert("Unable to delete booking: " + error.message);
    }
}


// FARE INPUT

const ticketFareInput = getElement("ticketFare");

if (ticketFareInput) {
    ticketFareInput.addEventListener("input", function() {
        originalFare = Number(this.value || 0);
        discountedFareValue = 0;

        const discountedInput = getElement("discountedFare");
        if (discountedInput) discountedInput.value = "";

        updatePaymentAmount();
    });
}


// =====================================================
// BUS SEARCH
// =====================================================

const busSearchForm = getElement("busSearchForm");

if (busSearchForm) {
    busSearchForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const source = getValue("busSource");
        const destination = getValue("busDestination");
        const travelDate = getValue("busTravelDate");

        const results = getElement("busSearchResults");

        if (!results) {
            console.error("HTML element busSearchResults is missing.");
            return;
        }

        if (!source || !destination || !travelDate) {
            results.innerHTML = `
                <p class="text-danger">
                    Please enter source, destination and travel date.
                </p>
            `;
            return;
        }

        if (source.toLowerCase() === destination.toLowerCase()) {
            results.innerHTML = `
                <p class="text-danger">
                    Source and destination cannot be the same.
                </p>
            `;
            return;
        }

        results.innerHTML = "<p>Searching for buses...</p>";

        try {
            const url =
                `/api/v1/buses/search?source=${encodeURIComponent(source)}` +
                `&destination=${encodeURIComponent(destination)}` +
                `&travelDate=${encodeURIComponent(travelDate)}`;

            const buses = await apiFetch(url);

            results.innerHTML = "";

            if (!Array.isArray(buses) || buses.length === 0) {
                results.innerHTML = `
                    <p class="text-danger">
                        No buses found for this journey.
                    </p>
                `;
                return;
            }

            buses.forEach(bus => {
                const card = document.createElement("div");

                card.className = "bus-result-card content-card";

                card.innerHTML = `
                    <div class="row align-items-center">
                        <div class="col-md-8">
                            <h5>${escapeHtml(bus.busName || bus.busNumber || "Bus")}</h5>

                            <p><strong>Bus Number:</strong>
                                ${escapeHtml(bus.busNumber)}</p>

                            <p><strong>Route:</strong>
                                ${escapeHtml(bus.source)} →
                                ${escapeHtml(bus.destination)}</p>

                            <p><strong>Departure:</strong>
                                ${escapeHtml(bus.departureTime)}</p>

                            <p><strong>Arrival:</strong>
                                ${escapeHtml(bus.arrivalTime)}</p>

                            <p><strong>Bus Type:</strong>
                                ${escapeHtml(bus.busType)}</p>

                            <p><strong>Available Seats:</strong>
                                ${escapeHtml(bus.availableSeats)}</p>
                        </div>

                        <div class="col-md-4 text-md-end">
                            <h4 class="text-success">
                                ₹${escapeHtml(bus.fare)}
                            </h4>

                            <button type="button"
                                class="btn btn-primary select-seat-button">
                                Select Seats
                            </button>
                        </div>
                    </div>
                `;

                const button = card.querySelector(".select-seat-button");

                if (button) {
                    button.addEventListener("click", function() {
                        selectBus(bus);
                    });
                }

                results.appendChild(card);
            });

        } catch (error) {
            console.error("Bus search error:", error);

            results.innerHTML = `
                <p class="text-danger">
                    Unable to search buses. ${escapeHtml(error.message)}
                </p>
            `;
        }
    });
}


// =====================================================
// SELECT BUS
// =====================================================

function selectBus(bus) {
    currentBus = bus;
    selectedSeatNumber = null;

    const selectedSeat = getElement("selectedSeat");
    if (selectedSeat) selectedSeat.value = "";

    navigateToPage("seats");

    loadSeats(bus);
}


// =====================================================
// SEAT SELECTION
// =====================================================

async function loadSeats(bus) {
    const seatContainer = getElement("seatSelection");

    if (!seatContainer) return;

    seatContainer.innerHTML = "<p>Loading seats...</p>";

    if (!bus.busId) {
        seatContainer.innerHTML = `
            <p class="text-danger">
                Bus ID is missing. Cannot load seats.
            </p>
        `;
        return;
    }

    try {
        const seats = await apiFetch(
            `/api/v1/buses/${encodeURIComponent(bus.busId)}/seats`
        );

        seatContainer.innerHTML = "";

        if (!Array.isArray(seats) || seats.length === 0) {
            seatContainer.innerHTML = "<p>No seats available.</p>";
            return;
        }

        seats.forEach(seat => {
            const button = document.createElement("button");

            button.type = "button";
            button.textContent = seat.seatNumber;

            const booked = String(seat.status).toUpperCase() === "BOOKED";

            button.className = booked
                ? "seat booked"
                : "seat available";

            button.disabled = booked;
            button.title = booked ? "Booked" : "Available";

            if (!booked) {
                button.addEventListener("click", function() {
                    selectSeat(seat, button);
                });
            }

            seatContainer.appendChild(button);
        });

    } catch (error) {
        console.error("Seat loading error:", error);

        seatContainer.innerHTML = `
            <p class="text-danger">
                Unable to load seats: ${escapeHtml(error.message)}
            </p>
        `;
    }
}


// SELECT SEAT

function selectSeat(seat, selectedButton) {
    selectedSeatNumber = seat.seatNumber;

    const selectedSeat = getElement("selectedSeat");

    if (selectedSeat) {
        selectedSeat.value = selectedSeatNumber;
    }

    document.querySelectorAll(
        "#seatSelection .seat.available, #seatSelection .seat.selected"
    ).forEach(button => {
        button.classList.remove("selected");
        button.classList.add("available");
    });

    selectedButton.classList.remove("available");
    selectedButton.classList.add("selected");

    if (currentBus) {
        const values = {
            busNumber: currentBus.busNumber,
            source: currentBus.source,
            destination: currentBus.destination,
            travelDate: currentBus.travelDate || getValue("busTravelDate"),
            seatNumber: selectedSeatNumber,
            ticketFare: currentBus.fare
        };

        Object.entries(values).forEach(([id, value]) => {
            const element = getElement(id);
            if (element) element.value = value ?? "";
        });

        originalFare = Number(currentBus.fare || 0);
        discountedFareValue = 0;

        updatePaymentAmount();
    }

    alert("Seat " + selectedSeatNumber + " selected successfully!");

    navigateToPage("bookings");
}


// =====================================================
// FARE COMPARISON
// =====================================================

async function compareFare(endpoint) {
    const source = getValue("fareSource") || getValue("busSource");
    const destination =
        getValue("fareDestination") || getValue("busDestination");

    const travelDate =
        getValue("fareTravelDate") || getValue("busTravelDate");

    const results = getElement("fareComparisonResults");

    if (!results) return;

    if (!source || !destination || !travelDate) {
        results.innerHTML = `
            <p class="text-danger">
                Please enter source, destination and travel date.
            </p>
        `;
        return;
    }

    results.innerHTML = "<p>Comparing fares...</p>";

    try {
        const url =
            `/api/v1/buses/${endpoint}?source=${encodeURIComponent(source)}` +
            `&destination=${encodeURIComponent(destination)}` +
            `&travelDate=${encodeURIComponent(travelDate)}`;

        const bus = await apiFetch(url);

        if (!bus || Object.keys(bus).length === 0) {
            results.innerHTML = "<p>No bus found.</p>";
            return;
        }

        results.innerHTML = `
            <div class="fare-comparison-card">
                <h5>${escapeHtml(bus.busName || bus.busNumber || "Bus")}</h5>

                <p><strong>Bus Number:</strong>
                    ${escapeHtml(bus.busNumber)}</p>

                <p><strong>Route:</strong>
                    ${escapeHtml(bus.source)} →
                    ${escapeHtml(bus.destination)}</p>

                <p><strong>Travel Date:</strong>
                    ${escapeHtml(bus.travelDate)}</p>

                <h4 class="text-success">
                    Fare: ₹${escapeHtml(bus.fare)}
                </h4>
            </div>
        `;

    } catch (error) {
        console.error("Fare comparison error:", error);

        results.innerHTML = `
            <p class="text-danger">
                Unable to compare fares: ${escapeHtml(error.message)}
            </p>
        `;
    }
}


const cheapestBtn = getElement("cheapestBtn");

if (cheapestBtn) {
    cheapestBtn.addEventListener("click", function() {
        compareFare("cheapest");
    });
}

const highestPriceBtn = getElement("highestPriceBtn");

if (highestPriceBtn) {
    highestPriceBtn.addEventListener("click", function() {
        compareFare("highest-price");
    });
}


// =====================================================
// COUPON APPLICATION
// =====================================================

const applyCouponBtn = getElement("applyCouponBtn");

if (applyCouponBtn) {
    applyCouponBtn.addEventListener("click", async function() {
        const couponCode = getValue("couponCode");

        const fare = Number(
            getValue("ticketFare") || originalFare || 0
        );

        if (!couponCode) {
            showMessage("couponMessage", "Please enter a coupon code.", "error");
            return;
        }

        if (fare <= 0) {
            showMessage(
                "couponMessage",
                "Please select a bus or enter a valid fare first.",
                "error"
            );
            return;
        }

        try {
            const url =
                `/api/v1/coupons/apply?couponCode=${encodeURIComponent(couponCode)}` +
                `&fare=${encodeURIComponent(fare)}`;

            const result = await apiFetch(url);

            const finalFare = typeof result === "number"
                ? result
                : Number(
                    result?.discountedFare ??
                    result?.finalFare ??
                    result?.finalAmount ??
                    result?.newFare
                );

            if (!Number.isFinite(finalFare)) {
                throw new Error("Unexpected coupon response.");
            }

            discountedFareValue = finalFare;

            const discountedInput = getElement("discountedFare");

            if (discountedInput) {
                discountedInput.value = finalFare;
            }

            updatePaymentAmount();

            showMessage(
                "couponMessage",
                "Coupon applied successfully! Discounted fare: ₹" + finalFare
            );

        } catch (error) {
            console.error("Coupon error:", error);

            showMessage(
                "couponMessage",
                "Unable to apply coupon: " + error.message,
                "error"
            );
        }
    });
}


// =====================================================
// PAYMENT
// =====================================================

const paymentMethod = getElement("paymentMethod");

if (paymentMethod) {
    paymentMethod.addEventListener("change", function() {
        const detailsSection = getElement("paymentDetailsSection");

        if (detailsSection) {
            detailsSection.style.display =
                this.value ? "block" : "none";
        }
    });
}

const payNowBtn = getElement("payNowBtn");

if (payNowBtn) {
    payNowBtn.addEventListener("click", function() {
        const amount = Number(getValue("paymentAmount"));
        const method = getValue("paymentMethod");
        const details = getValue("paymentDetails");

        if (amount <= 0) {
            showMessage(
                "paymentMessage",
                "Please select a bus or enter a valid fare first.",
                "error"
            );
            return;
        }

        if (!method) {
            showMessage(
                "paymentMessage",
                "Please select a payment method.",
                "error"
            );
            return;
        }

        if (!details) {
            showMessage(
                "paymentMessage",
                "Please enter the demo payment details.",
                "error"
            );
            return;
        }

        showMessage(
            "paymentMessage",
            "Demo payment successful! Amount: ₹" + amount +
            ". No real money has been charged."
        );
    });
}


// =====================================================
// BOOKING REPORTS
// =====================================================

async function loadReport(endpoint, parameters) {
    const results = getElement("reportResults");

    if (!results) return;

    results.innerHTML = "<p>Loading report...</p>";

    try {
        const query = new URLSearchParams(parameters).toString();

        const data = await apiFetch(`${API_URL}/${endpoint}?${query}`);

        results.innerHTML = "";

        const bookings = Array.isArray(data) ? data : [data];

        if (bookings.length === 0 || !bookings[0]) {
            results.innerHTML = "<p>No report records found.</p>";
            return;
        }

        const table = document.createElement("table");
        table.className = "table table-bordered table-hover";

        table.innerHTML = `
            <thead>
                <tr>
                    <th>Booking ID</th>
                    <th>Passenger</th>
                    <th>Bus Number</th>
                    <th>Source</th>
                    <th>Destination</th>
                    <th>Travel Date</th>
                    <th>Seat</th>
                    <th>Fare</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const tbody = table.querySelector("tbody");

        bookings.forEach(booking => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHtml(booking.bookingId ?? booking.id)}</td>
                <td>${escapeHtml(booking.passengerName)}</td>
                <td>${escapeHtml(booking.busNumber)}</td>
                <td>${escapeHtml(booking.source)}</td>
                <td>${escapeHtml(booking.destination)}</td>
                <td>${escapeHtml(booking.travelDate)}</td>
                <td>${escapeHtml(booking.seatNumber)}</td>
                <td>₹${escapeHtml(booking.ticketFare)}</td>
            `;

            tbody.appendChild(row);
        });

        results.appendChild(table);

        showMessage("reportMessage", "Report loaded successfully.");

    } catch (error) {
        console.error("Report error:", error);

        results.innerHTML = `
            <p class="text-danger">
                Unable to load report: ${escapeHtml(error.message)}
            </p>
        `;
    }
}


// ROUTE REPORT

const routeReportBtn = getElement("routeReportBtn");

if (routeReportBtn) {
    routeReportBtn.addEventListener("click", function() {
        const source = getValue("reportSource");
        const destination = getValue("reportDestination");

        if (!source || !destination) {
            showMessage(
                "reportMessage",
                "Please enter source and destination.",
                "error"
            );
            return;
        }

        loadReport("route", {
            source: source,
            dest: destination
        });
    });
}


// DATE REPORT

const dateReportBtn = getElement("dateReportBtn");

if (dateReportBtn) {
    dateReportBtn.addEventListener("click", function() {
        const travelDate = getValue("reportTravelDate");

        if (!travelDate) {
            showMessage(
                "reportMessage",
                "Please select a travel date.",
                "error"
            );
            return;
        }

        loadReport("date", {
            travelDate: travelDate
        });
    });
}


// PASSENGER REPORT

const passengerReportBtn = getElement("passengerReportBtn");

if (passengerReportBtn) {
    passengerReportBtn.addEventListener("click", function() {
        const passengerName = getValue("reportPassengerName");

        if (!passengerName) {
            showMessage(
                "reportMessage",
                "Please enter passenger name.",
                "error"
            );
            return;
        }

        loadReport("passenger", {
            passengerName: passengerName
        });
    });
}


// =====================================================
// INITIAL PAGE LOAD
// =====================================================

document.addEventListener("DOMContentLoaded", function() {

    console.log("Bus Booking Dashboard JavaScript loaded.");

    loadBookings();

    updatePaymentAmount();

    const detailsSection = getElement("paymentDetailsSection");

    if (detailsSection) {
        detailsSection.style.display = "none";
    }

});
