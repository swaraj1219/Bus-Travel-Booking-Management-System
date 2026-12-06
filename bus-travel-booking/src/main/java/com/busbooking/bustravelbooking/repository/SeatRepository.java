
package com.busbooking.bustravelbooking.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.busbooking.bustravelbooking.entity.Seat;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findByBusIdOrderBySeatNumberAsc(Long busId);

    boolean existsByBusIdAndSeatNumber(Long busId, Integer seatNumber);
}
