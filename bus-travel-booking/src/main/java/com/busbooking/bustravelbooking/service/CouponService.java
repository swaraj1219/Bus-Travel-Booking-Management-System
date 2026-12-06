
package com.busbooking.bustravelbooking.service;

import java.math.BigDecimal;
import java.math.RoundingMode;

import org.springframework.stereotype.Service;

import com.busbooking.bustravelbooking.entity.Coupon;
import com.busbooking.bustravelbooking.repository.CouponRepository;

@Service
public class CouponService {

    private final CouponRepository couponRepository;

    public CouponService(CouponRepository couponRepository) {
        this.couponRepository = couponRepository;
    }

    public BigDecimal applyCoupon(String couponCode, BigDecimal fare) {

        if (couponCode == null || couponCode.trim().isEmpty()) {
            throw new IllegalArgumentException("Please enter a coupon code");
        }

        if (fare == null || fare.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Invalid ticket fare");
        }

        Coupon coupon = couponRepository
                .findByCouponCodeIgnoreCase(couponCode.trim())
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid coupon code"));

        if (!Boolean.TRUE.equals(coupon.getActive())) {
            throw new IllegalArgumentException("This coupon is inactive");
        }

        BigDecimal discountValue = coupon.getDiscountValue();

        if (discountValue == null || discountValue.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Invalid coupon discount value");
        }

        BigDecimal discount;

        if ("PERCENTAGE".equalsIgnoreCase(coupon.getDiscountType())) {

            if (discountValue.compareTo(new BigDecimal("100")) > 0) {
                throw new IllegalArgumentException("Invalid discount percentage");
            }

            discount = fare.multiply(discountValue)
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);

        } else if ("FLAT".equalsIgnoreCase(coupon.getDiscountType())) {

            discount = discountValue;

        } else {
            throw new IllegalArgumentException("Invalid coupon discount type");
        }

        if (discount.compareTo(fare) > 0) {
            discount = fare;
        }

        return fare.subtract(discount)
                .setScale(2, RoundingMode.HALF_UP);
    }
}
