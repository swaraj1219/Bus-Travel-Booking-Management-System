package com.busbooking.bustravelbooking.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.busbooking.bustravelbooking.entity.BusBooking;

public interface BusBookingRepository extends JpaRepository<BusBooking, Long> {
    boolean existsByBusNumberIgnoreCaseAndTravelDateAndSeatNumber(
            String busNumber, LocalDate travelDate, Integer seatNumber);

    boolean existsByBusNumberIgnoreCaseAndTravelDateAndSeatNumberAndBookingIdNot(
            String busNumber, LocalDate travelDate, Integer seatNumber, Long bookingId);

    List<BusBooking> findBySourceIgnoreCaseAndDestinationIgnoreCaseOrderByTravelDateAsc(
            String source, String destination);

    List<BusBooking> findByTravelDateOrderByBookingIdDesc(LocalDate travelDate);

    List<BusBooking> findByPassengerNameContainingIgnoreCaseOrderByBookingIdDesc(
            String passengerName);
}
