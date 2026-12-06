
package com.busbooking.bustravelbooking.repository;

import java.util.Optional;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.busbooking.bustravelbooking.entity.Bus;

@Repository
public interface BusRepository extends JpaRepository<Bus, Long> {

    List<Bus> findBySourceIgnoreCaseAndDestinationIgnoreCase(
            String source,
            String destination
    );
    Optional<Bus> findByBusNumberIgnoreCase(String busNumber);
}
