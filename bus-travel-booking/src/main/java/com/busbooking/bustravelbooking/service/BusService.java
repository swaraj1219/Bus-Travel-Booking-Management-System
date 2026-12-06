
package com.busbooking.bustravelbooking.service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;

import com.busbooking.bustravelbooking.entity.Bus;
import com.busbooking.bustravelbooking.repository.BusRepository;

@Service
public class BusService {

    private final BusRepository repository;

    public BusService(BusRepository repository) {
        this.repository = repository;
    }

    public List<Bus> searchBuses(
            String source,
            String destination,
            LocalDate travelDate) {

        if (travelDate == null || travelDate.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Travel date must be today or later");
        }
        if (source.equalsIgnoreCase(destination)) {
            throw new IllegalArgumentException(
                    "Source and destination cannot be the same");
        }

        return repository
                .findBySourceIgnoreCaseAndDestinationIgnoreCase(source.trim(), destination.trim());
    }

    public List<Bus> sortByCheapest(List<Bus> buses) {
        buses.sort(Comparator.comparing(Bus::getFare));
        return buses;
    }

    public List<Bus> sortByHighestPrice(List<Bus> buses) {
        buses.sort(Comparator.comparing(Bus::getFare).reversed());
        return buses;
    }
    public Bus addBus(Bus bus) {
        return repository.save(bus);
    }
 // Get all available source and destination locations
    public List<String> getAllLocations() {

        return repository.findAll()
                .stream()
                .flatMap(bus -> java.util.stream.Stream.of(
                        bus.getSource(),
                        bus.getDestination()
                ))
                .filter(location -> location != null && !location.isBlank())
                .map(String::trim)
                .distinct()
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList();
    }
}
