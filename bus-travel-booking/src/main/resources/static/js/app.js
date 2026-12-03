
const API = "/api/v1/bus-bookings";

const form = document.getElementById("bookingForm");
const tableBody = document.getElementById("bookingTable");
const alertBox = document.getElementById("alertBox");

// Display success and error messages
function showAlert(message, type = "success") {
    alertBox.className = `alert alert-${type}`;
    alertBox.textContent = message;
}

function hideAlert() {
    alertBox.className = "alert d-none";
}

// Get today's date in YYYY-MM-DD format
function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Common API request function
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    if (!response.ok) {
        let message = `Request failed (${response.status})`;

        try {
            const data = await response.json();
            message = data.detail || data.message || data.error || message;
        } catch (_) {
            try {
                message = await response.text() || message;
            } catch (_) {}
        }

        throw new Error(message);
    }

    // DELETE may return 204 No Content
    if (response.status === 204) return null;

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

// Read booking form data
function getFormData() {
    return {
        passengerName: document.getElementById("passengerName").value.trim(),
        busNumber: document.getElementById("busNumber").value.trim(),
        source: document.getElementById("source").value.trim(),
        destination: document.getElementById("destination").value.trim(),
        travelDate: document.getElementById("travelDate").value,
        seatNumber: Number(document.getElementById("seatNumber").value),
        ticketFare: Number(document.getElementById("ticketFare").value)
    };
}

// Validate booking information
function validateBooking(booking) {
    if (!booking.passengerName || !booking.busNumber ||
        !booking.source || !booking.destination ||
        !booking.travelDate) {
        showAlert("Please fill in all required fields.", "warning");
        return false;
    }

    if (booking.source.toLowerCase() ===
        booking.destination.toLowerCase()) {
        showAlert("Source and destination must be different.", "warning");
        return false;
    }

    if (!Number.isInteger(booking.seatNumber) ||
        booking.seatNumber < 1 || booking.seatNumber > 50) {
        showAlert("Seat number must be between 1 and 50.", "warning");
        return false;
    }

    if (booking.travelDate < getToday()) {
        showAlert("Travel date must be today or a future date.", "warning");
        return false;
    }

    if (!Number.isFinite(booking.ticketFare) ||
        booking.ticketFare <= 0) {
        showAlert("Enter a valid ticket fare.", "warning");
        return false;
    }

    return true;
}

// Display booking records
function renderBookings(bookings) {
    tableBody.replaceChildren();

    document.getElementById("resultCount").textContent =
        `${bookings.length} booking(s) found`;

    if (!bookings.length) {
        const row = tableBody.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 9;
        cell.textContent = "No booking records found.";
        cell.className = "text-center";
        return;
    }

    bookings.forEach(booking => {
        const row = tableBody.insertRow();

        const values = [
            booking.bookingId,
            booking.passengerName,
            booking.busNumber,
            booking.source,
            booking.destination,
            booking.travelDate,
            booking.seatNumber,
            Number(booking.ticketFare).toFixed(2)
        ];

        values.forEach(value => {
            const cell = row.insertCell();
            cell.textContent = value ?? "";
        });

        const actionCell = row.insertCell();

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "btn btn-sm btn-primary me-2";
        editButton.addEventListener("click", () => editBooking(booking));

        const cancelButton = document.createElement("button");
        cancelButton.textContent = "Cancel";
        cancelButton.className = "btn btn-sm btn-danger";
        cancelButton.addEventListener("click", () =>
            cancelBooking(booking.bookingId)
        );

        actionCell.append(editButton, cancelButton);
    });
}

// Load all bookings or report results
async function loadBookings(url = API) {
    try {
        hideAlert();

        const bookings = await apiRequest(url);
        renderBookings(Array.isArray(bookings) ? bookings : []);

    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// Add or update booking
form.addEventListener("submit", async event => {
    event.preventDefault();
    hideAlert();

    const bookingId = document.getElementById("bookingId").value;
    const booking = getFormData();

    if (!validateBooking(booking)) return;

    try {
        await apiRequest(
            bookingId ? `${API}/${bookingId}` : API,
            {
                method: bookingId ? "PUT" : "POST",
                body: JSON.stringify(booking)
            }
        );

        showAlert(
            bookingId
                ? "Booking updated successfully."
                : "Booking added successfully."
        );

        resetForm();
        await loadBookings();

    } catch (error) {
        showAlert(error.message, "danger");
    }
});

// Edit booking
function editBooking(booking) {
    document.getElementById("bookingId").value = booking.bookingId;

    [
        "passengerName",
        "busNumber",
        "source",
        "destination",
        "travelDate",
        "seatNumber",
        "ticketFare"
    ].forEach(key => {
        document.getElementById(key).value = booking[key] ?? "";
    });

    document.getElementById("formHeading").textContent =
        `Edit Booking #${booking.bookingId}`;

    document.getElementById("saveButton").textContent = "Update Booking";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Cancel booking
async function cancelBooking(id) {
    if (!confirm(`Cancel booking #${id}?`)) return;

    try {
        await apiRequest(`${API}/${id}`, {
            method: "DELETE"
        });

        showAlert("Booking cancelled successfully.");
        await loadBookings();

    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// Reset form
function resetForm() {
    form.reset();

    document.getElementById("bookingId").value = "";

    document.getElementById("formHeading").textContent =
        "Add Bus Booking";

    document.getElementById("saveButton").textContent =
        "Save Booking";
}

// Reset button
document.getElementById("resetButton")
    .addEventListener("click", resetForm);

// Show all bookings
document.getElementById("showAll")
    .addEventListener("click", () => loadBookings());

// Route report
document.getElementById("routeReport")
    .addEventListener("click", () => {

        const source = document.getElementById("reportSource").value.trim();
        const dest = document.getElementById("reportDest").value.trim();

        if (!source || !dest) {
            showAlert("Enter both route source and destination.", "warning");
            return;
        }

        const params = new URLSearchParams({ source, dest });

        loadBookings(`${API}/reports/route?${params}`);
    });

// Travel date report
document.getElementById("dateReport")
    .addEventListener("click", () => {

        const travelDate = document.getElementById("reportDate").value;

        if (!travelDate) {
            showAlert("Select a travel date.", "warning");
            return;
        }

        const params = new URLSearchParams({ travelDate });

        loadBookings(`${API}/reports/date?${params}`);
    });

// Passenger report
document.getElementById("passengerReport")
    .addEventListener("click", () => {

        const passengerName =
            document.getElementById("reportPassenger").value.trim();

        if (!passengerName) {
            showAlert("Enter a passenger name.", "warning");
            return;
        }

        const params = new URLSearchParams({ passengerName });

        loadBookings(`${API}/reports/passenger?${params}`);
    });

// Load bookings when page opens
loadBookings();
