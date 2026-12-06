
package com.busbooking.bustravelbooking.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.busbooking.bustravelbooking.entity.BusBooking;

@Repository
public interface BusBookingRepository extends JpaRepository<BusBooking, Long> {

    List<BusBooking> findBySourceIgnoreCaseAndDestinationIgnoreCase(
        String source, String destination);

    List<BusBooking> findByTravelDate(LocalDate travelDate);

    List<BusBooking> findByPassengerNameContainingIgnoreCase(
        String passengerName);
    List<BusBooking> findByBusNumberAndTravelDate(
            String busNumber,
            LocalDate travelDate
    );

    boolean existsByBusNumberAndTravelDateAndSeatNumber(
        String busNumber, LocalDate travelDate, Integer seatNumber);
}
