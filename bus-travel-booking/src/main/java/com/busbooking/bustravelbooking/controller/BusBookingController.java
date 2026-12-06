
package com.busbooking.bustravelbooking.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.busbooking.bustravelbooking.entity.BusBooking;
import com.busbooking.bustravelbooking.service.BusBookingService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/bus-bookings")
@CrossOrigin
public class BusBookingController {

    private final BusBookingService service;

    public BusBookingController(BusBookingService service) {
        this.service = service;
    }

    // Get all bookings
    @GetMapping
    public List<BusBooking> getAllBookings() {
        return service.getAllBookings();
    }

    // Get booking by ID
    @GetMapping("/{id}")
    public BusBooking getBookingById(@PathVariable Long id) {
        return service.getBookingById(id);
    }

    // Create booking
    @PostMapping
    public ResponseEntity<BusBooking> createBooking(
            @Valid @RequestBody BusBooking booking) {

        BusBooking savedBooking = service.createBooking(booking);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savedBooking);
    }

    // Update booking
    @PutMapping("/{id}")
    public BusBooking updateBooking(
            @PathVariable Long id,
            @Valid @RequestBody BusBooking booking) {

        return service.updateBooking(id, booking);
    }

    // Delete booking
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteBooking(
            @PathVariable Long id) {

        service.deleteBooking(id);

        return ResponseEntity.ok("Booking cancelled successfully");
    }

    // Search by route
    @GetMapping("/route")
    public List<BusBooking> getBookingsByRoute(
            @RequestParam String source,
            @RequestParam String dest) {

        return service.getBookingsByRoute(source, dest);
    }

    // Search by travel date
    @GetMapping("/date")
    public List<BusBooking> getBookingsByTravelDate(
            @RequestParam LocalDate travelDate) {

        return service.getBookingsByTravelDate(travelDate);
    }

    // Search by passenger name
    @GetMapping("/passenger")
    public List<BusBooking> getBookingsByPassengerName(
            @RequestParam String passengerName) {

        return service.getBookingsByPassengerName(passengerName);
    }

    // Handle booking errors
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleBadRequest(
            IllegalArgumentException exception) {

        return ResponseEntity.badRequest().body(exception.getMessage());
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<String> handleNotFound(
            RuntimeException exception) {

        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(exception.getMessage());
    }
}
