
package com.busbooking.bustravelbooking.controller;

import java.util.List;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;

import org.springframework.web.bind.annotation.*;

import com.busbooking.bustravelbooking.entity.Seat;
import com.busbooking.bustravelbooking.service.SeatService;

@RestController
@RequestMapping("/api/v1/buses")
@CrossOrigin
public class SeatController {

    private final SeatService seatService;

    public SeatController(SeatService seatService) {
        this.seatService = seatService;
    }

    @GetMapping("/{busId}/seats")
    public List<Seat> getSeats(@PathVariable Long busId, @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate travelDate) {
        return seatService.getSeats(busId, travelDate);
    }
}
