const API = "/api/v1/bus-bookings";
const form = document.getElementById("bookingForm");
const tableBody = document.getElementById("bookingTable");
const alertBox = document.getElementById("alertBox");

function showAlert(message, type = "success") {
    alertBox.className = `alert alert-${type}`;
    alertBox.textContent = message;
}
function hideAlert() { alertBox.className = "alert d-none"; }

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        headers: { "Content-Type": "application/json", ...(options.headers || {}) },
        ...options
    });
    if (!response.ok) {
        let message = `Request failed (${response.status})`;
        try {
            const data = await response.json();
            message = data.detail || data.message || data.error || message;
        } catch (_) {
            try { message = await response.text() || message; } catch (_) {}
        }
        throw new Error(message);
    }
    if (response.status === 204) return null;
    return response.json();
}

function renderBookings(bookings) {
    tableBody.replaceChildren();
    document.getElementById("resultCount").textContent = `${bookings.length} booking(s) found`;
    if (!bookings.length) {
        const row = tableBody.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 8;
        cell.className = "text-center text-muted";
        cell.textContent = "No bookings found.";
        return;
    }
    bookings.forEach(b => {
        const row = tableBody.insertRow();
        [b.bookingId, b.passengerName, b.busNumber,
         `${b.source} → ${b.destination}`, b.travelDate, b.seatNumber,
         `₹${Number(b.ticketFare).toFixed(2)}`].forEach(value => {
            const cell = row.insertCell();
            cell.textContent = value ?? "";
        });
        const actions = row.insertCell();
        const edit = document.createElement("button");
        edit.className = "btn btn-sm btn-warning";
        edit.textContent = "Edit";
        edit.addEventListener("click", () => editBooking(b));
        const cancel = document.createElement("button");
        cancel.className = "btn btn-sm btn-danger";
        cancel.textContent = "Cancel";
        cancel.addEventListener("click", () => cancelBooking(b.bookingId));
        actions.append(edit, cancel);
    });
}

async function loadBookings(url = API) {
    try { renderBookings(await apiRequest(url)); }
    catch (error) { showAlert(error.message, "danger"); }
}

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

form.addEventListener("submit", async event => {
    event.preventDefault();
    hideAlert();
    const bookingId = document.getElementById("bookingId").value;
    const booking = getFormData();
    if (booking.source.toLowerCase() === booking.destination.toLowerCase()) {
        showAlert("Source and destination must be different.", "warning");
        return;
    }
    if (booking.travelDate < new Date().toLocaleDateString("en-CA")) {
        showAlert("Travel date must be today or a future date.", "warning");
        return;
    }
    try {
        await apiRequest(bookingId ? `${API}/${bookingId}` : API, {
            method: bookingId ? "PUT" : "POST",
            body: JSON.stringify(booking)
        });
        showAlert(bookingId ? "Booking updated successfully." : "Booking added successfully.");
        resetForm();
        await loadBookings();
    } catch (error) { showAlert(error.message, "danger"); }
});

function editBooking(b) {
    document.getElementById("bookingId").value = b.bookingId;
    ["passengerName", "busNumber", "source", "destination", "travelDate", "seatNumber", "ticketFare"]
        .forEach(key => document.getElementById(key).value = b[key]);
    document.getElementById("formHeading").textContent = `Edit Booking #${b.bookingId}`;
    document.getElementById("saveButton").textContent = "Update Booking";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function cancelBooking(id) {
    if (!confirm(`Cancel booking #${id}?`)) return;
    try {
        await apiRequest(`${API}/${id}`, { method: "DELETE" });
        showAlert("Booking cancelled successfully.");
        await loadBookings();
    } catch (error) { showAlert(error.message, "danger"); }
}

function resetForm() {
    form.reset();
    document.getElementById("bookingId").value = "";
    document.getElementById("formHeading").textContent = "Add Bus Booking";
    document.getElementById("saveButton").textContent = "Save Booking";
}
document.getElementById("resetButton").addEventListener("click", resetForm);
document.getElementById("showAll").addEventListener("click", () => loadBookings());
document.getElementById("routeReport").addEventListener("click", () => {
    const source = document.getElementById("reportSource").value.trim();
    const dest = document.getElementById("reportDest").value.trim();
    if (!source || !dest) return showAlert("Enter both route source and destination.", "warning");
    const params = new URLSearchParams({ source, dest });
    loadBookings(`${API}/reports/route?${params}`);
});
document.getElementById("dateReport").addEventListener("click", () => {
    const travelDate = document.getElementById("reportDate").value;
    if (!travelDate) return showAlert("Select a travel date.", "warning");
    loadBookings(`${API}/reports/date?${new URLSearchParams({ travelDate })}`);
});
document.getElementById("passengerReport").addEventListener("click", () => {
    const passengerName = document.getElementById("reportPassenger").value.trim();
    if (!passengerName) return showAlert("Enter a passenger name.", "warning");
    loadBookings(`${API}/reports/passenger?${new URLSearchParams({ passengerName })}`);
});

loadBookings();
