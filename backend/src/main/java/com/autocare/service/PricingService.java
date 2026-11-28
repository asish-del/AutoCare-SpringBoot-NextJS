package com.autocare.service;

import com.autocare.model.BookingStatus;
import com.autocare.model.ServiceMode;
import com.autocare.model.ServiceType;
import com.autocare.repo.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * AI-style dynamic pricing (yield management): weekend workshop slots cost more,
 * mid-week doorstep slots are discounted, and a demand surcharge applies when a day fills up.
 */
@Service
@RequiredArgsConstructor
public class PricingService {

    public record Quote(int basePrice, double multiplier, int finalPrice, String reason) {}
    public record DayPrice(LocalDate date, String dayName, double doorstep, double workshop, String label) {}

    private final BookingRepository bookings;

    @Value("${autocare.daily-capacity:20}")
    private int dailyCapacity;

    public double multiplier(ServiceMode mode, LocalDate date) {
        DayOfWeek d = date.getDayOfWeek();
        boolean weekend = d == DayOfWeek.SATURDAY || d == DayOfWeek.SUNDAY;
        boolean midweek = d == DayOfWeek.TUESDAY || d == DayOfWeek.WEDNESDAY || d == DayOfWeek.THURSDAY;
        double f = 1.0;
        if (weekend) {
            f += (mode == ServiceMode.WORKSHOP) ? 0.25 : 0.10;
        } else if (mode == ServiceMode.DOORSTEP) {
            f -= midweek ? 0.10 : 0.05;
        }
        double load = demandLoad(date);
        if (load >= 0.8) f += 0.15;
        else if (load >= 0.5) f += 0.07;
        return Math.round(f * 100.0) / 100.0;
    }

    private double demandLoad(LocalDate date) {
        long booked = bookings.countBySlotBetweenAndStatusNot(
                date.atStartOfDay(), date.plusDays(1).atStartOfDay(), BookingStatus.CANCELLED);
        return (double) booked / Math.max(1, dailyCapacity);
    }

    public Quote quote(ServiceType type, ServiceMode mode, LocalDateTime slot) {
        double m = multiplier(mode, slot.toLocalDate());
        int finalPrice = (int) Math.round(type.getBasePrice() * m);
        return new Quote(type.getBasePrice(), m, finalPrice, explain(mode, slot.toLocalDate(), m));
    }

    public List<DayPrice> calendar(int days) {
        List<DayPrice> out = new ArrayList<>();
        LocalDate start = LocalDate.now().plusDays(1);
        for (int i = 0; i < days; i++) {
            LocalDate d = start.plusDays(i);
            double door = multiplier(ServiceMode.DOORSTEP, d);
            double shop = multiplier(ServiceMode.WORKSHOP, d);
            String label = shop >= 1.2 ? "Peak" : (door < 1.0 ? "Value" : "Standard");
            out.add(new DayPrice(d, d.getDayOfWeek().name().substring(0, 3), door, shop, label));
        }
        return out;
    }

    private String explain(ServiceMode mode, LocalDate date, double m) {
        DayOfWeek d = date.getDayOfWeek();
        boolean weekend = d == DayOfWeek.SATURDAY || d == DayOfWeek.SUNDAY;
        StringBuilder sb = new StringBuilder();
        if (weekend) sb.append("Weekend demand surcharge. ");
        else if (mode == ServiceMode.DOORSTEP) sb.append("Weekday doorstep discount. ");
        double load = demandLoad(date);
        if (load >= 0.5) sb.append("High booking load on this date. ");
        if (sb.length() == 0) sb.append("Standard rate. ");
        sb.append("Multiplier x").append(m);
        return sb.toString();
    }
}
