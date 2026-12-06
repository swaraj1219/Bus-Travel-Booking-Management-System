
package com.busbooking.bustravelbooking.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.busbooking.bustravelbooking.entity.Bus;
import com.busbooking.bustravelbooking.service.BusService;

@RestController
@RequestMapping("/api/v1/buses")
@CrossOrigin
public class BusController {

    private final BusService service;

    public BusController(BusService service) {
        this.service = service;
    }

    @GetMapping("/search")
    public List<Bus> searchBuses(
            @RequestParam String source,
            @RequestParam String destination,
            @RequestParam LocalDate travelDate) {

        return service.searchBuses(source, destination, travelDate);
    }

    @GetMapping("/cheapest")
    public List<Bus> getCheapestBuses(
            @RequestParam String source,
            @RequestParam String destination,
            @RequestParam LocalDate travelDate) {

        List<Bus> buses = service.searchBuses(source, destination, travelDate);
        return service.sortByCheapest(buses);
    }

    @GetMapping("/highest-price")
    public List<Bus> getHighestPriceBuses(
            @RequestParam String source,
            @RequestParam String destination,
            @RequestParam LocalDate travelDate) {

        List<Bus> buses = service.searchBuses(source, destination, travelDate);
        return service.sortByHighestPrice(buses);
    }

    @PostMapping("/add")
    public Bus addBus(@RequestBody Bus bus) {
        return service.addBus(bus);
    }
 // Get all available source and destination locations
    @GetMapping("/locations")
    public List<String> getAllLocations() {
        return service.getAllLocations();
    }
}
