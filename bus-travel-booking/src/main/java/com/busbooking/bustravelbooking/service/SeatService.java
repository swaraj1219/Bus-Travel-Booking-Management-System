
package com.busbooking.bustravelbooking.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.busbooking.bustravelbooking.entity.Bus;
import com.busbooking.bustravelbooking.entity.BusBooking;
import com.busbooking.bustravelbooking.entity.Seat;
import com.busbooking.bustravelbooking.repository.BusBookingRepository;
import com.busbooking.bustravelbooking.repository.BusRepository;
import com.busbooking.bustravelbooking.repository.SeatRepository;

@Service
public class SeatService {

    private final SeatRepository seatRepository;
    private final BusRepository busRepository;
    private final BusBookingRepository bookingRepository;

    public SeatService(
            SeatRepository seatRepository,
            BusRepository busRepository,
            BusBookingRepository bookingRepository) {

        this.seatRepository = seatRepository;
        this.busRepository = busRepository;
        this.bookingRepository = bookingRepository;
    }

    public List<Seat> getSeats(Long busId, java.time.LocalDate travelDate) {
        Bus bus = busRepository.findById(busId)
                .orElseThrow(() -> new RuntimeException("Bus not found"));
        List<BusBooking> bookings = bookingRepository.findByBusNumberAndTravelDate(bus.getBusNumber(), travelDate);
        List<Seat> seats = new ArrayList<>();
        for (int i = 1; i <= bus.getTotalSeats(); i++) {
            final int number = i;
            Seat seat = new Seat();
            seat.setBusId(busId);
            seat.setSeatNumber(number);
            seat.setStatus(bookings.stream().anyMatch(b -> b.getSeatNumber().equals(number)) ? "BOOKED" : "AVAILABLE");
            seats.add(seat);
        }
        return seats;
    }
}
