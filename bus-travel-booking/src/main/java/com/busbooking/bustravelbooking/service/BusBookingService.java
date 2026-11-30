package com.busbooking.bustravelbooking.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.busbooking.bustravelbooking.entity.BusBooking;
import com.busbooking.bustravelbooking.repository.BusBookingRepository;

@Service
public class BusBookingService {

    private final BusBookingRepository repository;

    public BusBookingService(BusBookingRepository repository) {
        this.repository = repository;
    }

    public List<BusBooking> findAll() {
        return repository.findAll();
    }

    public BusBooking findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found with ID: " + id));
    }

    public BusBooking create(BusBooking booking) {
        validateBusinessRules(booking, null);
        booking.setBookingId(null);
        return repository.save(booking);
    }

    public BusBooking update(Long id, BusBooking updated) {
        BusBooking existing = findById(id);
        validateBusinessRules(updated, id);

        existing.setPassengerName(updated.getPassengerName());
        existing.setBusNumber(updated.getBusNumber());
        existing.setSource(updated.getSource());
        existing.setDestination(updated.getDestination());
        existing.setTravelDate(updated.getTravelDate());
        existing.setSeatNumber(updated.getSeatNumber());
        existing.setTicketFare(updated.getTicketFare());
        return repository.save(existing);
    }

    public void delete(Long id) {
        repository.delete(findById(id));
    }

    public List<BusBooking> findByRoute(String source, String destination) {
        return repository.findBySourceIgnoreCaseAndDestinationIgnoreCaseOrderByTravelDateAsc(
                source.trim(), destination.trim());
    }

    public List<BusBooking> findByTravelDate(LocalDate travelDate) {
        return repository.findByTravelDateOrderByBookingIdDesc(travelDate);
    }

    public List<BusBooking> findByPassenger(String passengerName) {
        return repository.findByPassengerNameContainingIgnoreCaseOrderByBookingIdDesc(
                passengerName.trim());
    }

    private void validateBusinessRules(BusBooking booking, Long currentId) {
        if (booking.getTravelDate().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Travel date must be today or a future date.");
        }

        if (booking.getSource().trim().equalsIgnoreCase(booking.getDestination().trim())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Source and destination must be different.");
        }

        boolean seatAlreadyBooked = currentId == null
                ? repository.existsByBusNumberIgnoreCaseAndTravelDateAndSeatNumber(
                        booking.getBusNumber(), booking.getTravelDate(), booking.getSeatNumber())
                : repository.existsByBusNumberIgnoreCaseAndTravelDateAndSeatNumberAndBookingIdNot(
                        booking.getBusNumber(), booking.getTravelDate(),
                        booking.getSeatNumber(), currentId);

        if (seatAlreadyBooked) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This seat is already booked for this bus and travel date.");
        }
    }
}
