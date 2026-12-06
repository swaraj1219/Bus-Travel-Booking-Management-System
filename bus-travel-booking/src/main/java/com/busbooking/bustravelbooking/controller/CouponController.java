
package com.busbooking.bustravelbooking.controller;

import java.math.BigDecimal;

import org.springframework.web.bind.annotation.*;

import com.busbooking.bustravelbooking.entity.Coupon;
import com.busbooking.bustravelbooking.repository.CouponRepository;
import com.busbooking.bustravelbooking.service.CouponService;

@RestController
@RequestMapping("/api/v1/coupons")
@CrossOrigin
public class CouponController {

    private final CouponRepository couponRepository;
    private final CouponService couponService;

    public CouponController(
            CouponRepository couponRepository,
            CouponService couponService) {

        this.couponRepository = couponRepository;
        this.couponService = couponService;
    }

    @PostMapping
    public Coupon addCoupon(@RequestBody Coupon coupon) {

        if (coupon.getCouponCode() == null ||
                coupon.getCouponCode().trim().isEmpty()) {
            throw new IllegalArgumentException("Coupon code is required");
        }

        coupon.setCouponCode(
                coupon.getCouponCode().trim().toUpperCase());

        return couponRepository.save(coupon);
    }

    @GetMapping("/apply")
    public BigDecimal applyCoupon(
            @RequestParam String couponCode,
            @RequestParam BigDecimal fare) {

        if (couponCode == null || couponCode.trim().isEmpty()) {
            throw new IllegalArgumentException("Please enter a coupon code");
        }

        if (fare == null || fare.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Fare must be greater than zero");
        }

        return couponService.applyCoupon(couponCode, fare);
    }
}
