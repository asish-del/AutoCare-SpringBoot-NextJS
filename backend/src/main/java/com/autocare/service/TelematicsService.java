package com.autocare.service;

import com.autocare.model.Booking;
import com.autocare.repo.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

/** Simulated telematics alerts (the MVP has no live OBD feed): deterministic per vehicle registration number. */
@Service
@RequiredArgsConstructor
public class TelematicsService {
    public record Alert(String regNo, String vehicle, String severity, String message, String suggestedService) {}

    private final BookingRepository bookings;

    public List<Alert> alerts() {
        Map<String, Booking> latest = new LinkedHashMap<>();
        for (Booking b : bookings.findAllByOrderByCreatedAtDesc()) latest.putIfAbsent(b.getRegNo(), b);
        List<Alert> out = new ArrayList<>();
        for (Booking b : latest.values()) {
            Random r = new Random(b.getRegNo().hashCode());
            int oilLife = r.nextInt(100);
            int brakeWear = r.nextInt(100);
            int battery = 40 + r.nextInt(60);
            String car = b.getCarMake() + " " + b.getCarModel();
            if (oilLife < 20) out.add(new Alert(b.getRegNo(), car, "HIGH", "Engine oil life at " + oilLife + "%", "OIL_FILTER_CHANGE"));
            if (brakeWear > 75) out.add(new Alert(b.getRegNo(), car, "HIGH", "Brake pad wear at " + brakeWear + "%", "BRAKE_PAD"));
            if (battery < 55) out.add(new Alert(b.getRegNo(), car, "MEDIUM", "Battery health at " + battery + "%", "BATTERY_CHECK"));
        }
        return out;
    }
}
