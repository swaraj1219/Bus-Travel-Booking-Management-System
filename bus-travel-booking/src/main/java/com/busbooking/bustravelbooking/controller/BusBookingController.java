package com.busbooking.bustravelbooking.controller;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import java.math.BigDecimal;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.busbooking.bustravelbooking.entity.BusBooking;
import com.busbooking.bustravelbooking.service.BusBookingService;

import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/v1/bus-bookings")
@Validated
public class BusBookingController {

    private final BusBookingService service;

    public BusBookingController(BusBookingService service) {
        this.service = service;
    }

    @GetMapping
    public List<BusBooking> getAllBookings() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public BusBooking getBookingById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BusBooking createBooking(@Valid @RequestBody BookingRequest request) {
        return service.create(request.toEntity());
    }

    @PutMapping("/{id}")
    public BusBooking updateBooking(@PathVariable Long id,
                                    @Valid @RequestBody BookingRequest request) {
        return service.update(id, request.toEntity());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBooking(@PathVariable Long id) {
        service.delete(id);
    }

    @GetMapping("/reports/route")
    public List<BusBooking> reportByRoute(
            @RequestParam @NotBlank String source,
            @RequestParam @NotBlank String dest) {
        return service.findByRoute(source, dest);
    }

    @GetMapping("/reports/date")
    public List<BusBooking> reportByDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate travelDate) {
        return service.findByTravelDate(travelDate);
    }

    @GetMapping("/reports/passenger")
    public List<BusBooking> reportByPassenger(
            @RequestParam @NotBlank String passengerName) {
        return service.findByPassenger(passengerName);
    }

    public record BookingRequest(
            @NotBlank @Size(max = 100) String passengerName,
            @NotBlank @Size(max = 30) String busNumber,
            @NotBlank @Size(max = 100) String source,
            @NotBlank @Size(max = 100) String destination,
            @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate travelDate,
            @NotNull @Min(1) @Max(50) Integer seatNumber,
            @NotNull @DecimalMin("0.01") BigDecimal ticketFare) {

        public BusBooking toEntity() {
            BusBooking booking = new BusBooking();
            booking.setPassengerName(passengerName.trim());
            booking.setBusNumber(busNumber.trim());
            booking.setSource(source.trim());
            booking.setDestination(destination.trim());
            booking.setTravelDate(travelDate);
            booking.setSeatNumber(seatNumber);
            booking.setTicketFare(ticketFare);
            return booking;
        }
    }
}
