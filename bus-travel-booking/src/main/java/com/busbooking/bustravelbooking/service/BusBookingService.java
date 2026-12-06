
package com.busbooking.bustravelbooking.service;

import java.util.List;
import com.busbooking.bustravelbooking.entity.Bus;
import com.busbooking.bustravelbooking.repository.BusRepository;

import org.springframework.stereotype.Service;

import com.busbooking.bustravelbooking.entity.BusBooking;
import com.busbooking.bustravelbooking.repository.BusBookingRepository;

@Service
public class BusBookingService {

    private final BusBookingRepository repository;

    private final BusRepository busRepository;

    public BusBookingService(BusBookingRepository repository, BusRepository busRepository) {
        this.busRepository = busRepository;
        this.repository = repository;
    }

    // Get all bookings
    public List<BusBooking> getAllBookings() {
        return repository.findAll();
    }

    // Get booking by ID
    public BusBooking getBookingById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Booking not found with ID: " + id));
    }

    // Create booking
    public BusBooking createBooking(BusBooking booking) {

        validateBooking(booking);

        checkDuplicateSeat(booking, null);

        return repository.save(booking);
    }

    // Update booking
    public BusBooking updateBooking(Long id, BusBooking booking) {

        BusBooking existing = getBookingById(id);

        validateBooking(booking);

        checkDuplicateSeat(booking, id);

        existing.setPassengerName(booking.getPassengerName());
        existing.setBusNumber(booking.getBusNumber());
        existing.setSource(booking.getSource());
        existing.setDestination(booking.getDestination());
        existing.setTravelDate(booking.getTravelDate());
        existing.setSeatNumber(booking.getSeatNumber());
        existing.setTicketFare(booking.getTicketFare());

        return repository.save(existing);
    }

    // Delete booking
    public void deleteBooking(Long id) {
        BusBooking booking = getBookingById(id);
        repository.delete(booking);
    }

    // Search by route
    public List<BusBooking> getBookingsByRoute(
            String source, String destination) {

        return repository.findBySourceIgnoreCaseAndDestinationIgnoreCase(
                source, destination);
    }

    // Search by travel date
    public List<BusBooking> getBookingsByTravelDate(
            java.time.LocalDate travelDate) {

        return repository.findByTravelDate(travelDate);
    }

    // Search by passenger name
    public List<BusBooking> getBookingsByPassengerName(
            String passengerName) {

        return repository.findByPassengerNameContainingIgnoreCase(
                passengerName);
    }

    // Validate booking details
    private void validateBooking(BusBooking booking) {
        Bus bus = busRepository.findByBusNumberIgnoreCase(booking.getBusNumber())
                .orElseThrow(() -> new IllegalArgumentException("Bus not found"));
        if (!bus.getSource().equalsIgnoreCase(booking.getSource()) || !bus.getDestination().equalsIgnoreCase(booking.getDestination())) {
            throw new IllegalArgumentException("Bus does not operate on this route");
        }
        if (booking.getSeatNumber() == null || booking.getSeatNumber() < 1 || booking.getSeatNumber() > bus.getTotalSeats()) {
            throw new IllegalArgumentException("Invalid seat number");
        }
        booking.setBusNumber(bus.getBusNumber());


        if (booking.getSource().equalsIgnoreCase(
                booking.getDestination())) {

            throw new IllegalArgumentException(
                    "Source and destination cannot be the same");
        }
    }

    // Check duplicate seat
    private void checkDuplicateSeat(BusBooking booking, Long currentId) {

        boolean duplicate = repository.findAll().stream()
                .anyMatch(existing ->
                    !existing.getBookingId().equals(currentId)
                    && existing.getBusNumber().equalsIgnoreCase(
                            booking.getBusNumber())
                    && existing.getTravelDate().equals(
                            booking.getTravelDate())
                    && existing.getSeatNumber().equals(
                            booking.getSeatNumber())
                );

        if (duplicate) {
            throw new IllegalArgumentException(
                    "This seat is already booked for this bus and date");
        }
    }
}
