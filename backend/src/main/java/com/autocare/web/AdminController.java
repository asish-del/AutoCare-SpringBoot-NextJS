package com.autocare.web;

import com.autocare.model.*;
import com.autocare.repo.BookingRepository;
import com.autocare.repo.UserRepository;
import com.autocare.service.JobService;
import com.autocare.service.TelematicsService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    private final BookingRepository bookings;
    private final UserRepository users;
    private final JobService jobs;
    private final TelematicsService telematics;

    @Value("${autocare.daily-capacity:20}")
    private int dailyCapacity;

    @GetMapping("/stats")
    public Dtos.AdminStats stats() {
        List<Booking> done = bookings.findByStatus(BookingStatus.COMPLETED);
        LocalDate today = LocalDate.now();
        long todayCount = bookings.countBySlotBetweenAndStatusNot(today.atStartOfDay(), today.plusDays(1).atStartOfDay(), BookingStatus.CANCELLED);
        long active = users.findByRole(Role.MECHANIC).stream().filter(m -> m.isActive() && m.isDepositPaid()).count();
        return new Dtos.AdminStats(bookings.count(), done.size(), bookings.countByStatus(BookingStatus.IN_PROGRESS),
                bookings.countByStatus(BookingStatus.REQUESTED) + bookings.countByStatus(BookingStatus.ASSIGNED),
                todayCount, (int) Math.min(100, todayCount * 100 / Math.max(1, dailyCapacity)),
                done.stream().mapToInt(Booking::getPrice).sum(),
                done.stream().mapToInt(b -> b.getCommission() + b.getToolFee()).sum(), active);
    }

    @GetMapping("/bookings")
    public List<Dtos.BookingView> allBookings() {
        return bookings.findAllByOrderByCreatedAtDesc().stream()
                .map(b -> new Dtos.BookingView(b, jobs.proofsOf(b.getId()))).toList();
    }

    @GetMapping("/mechanics")
    public List<AppUser> mechanics() {
        return users.findByRole(Role.MECHANIC);
    }

    @PostMapping("/mechanics/{id}/approve")
    public AppUser approve(@PathVariable Long id) {
        AppUser m = users.findById(id).filter(u -> u.getRole() == Role.MECHANIC)
                .orElseThrow(() -> new NoSuchElementException("Mechanic not found"));
        m.setDepositPaid(true);
        return users.save(m);
    }

    @PostMapping("/bookings/{id}/assign")
    public Booking assign(@PathVariable Long id, @RequestParam Long mechanicId) {
        Booking b = bookings.findById(id).orElseThrow(() -> new NoSuchElementException("Booking not found"));
        AppUser m = users.findById(mechanicId).filter(u -> u.getRole() == Role.MECHANIC && u.isDepositPaid())
                .orElseThrow(() -> new IllegalArgumentException("Choose an approved mechanic"));
        if (b.getStatus() != BookingStatus.REQUESTED && b.getStatus() != BookingStatus.ASSIGNED) {
            throw new IllegalStateException("Booking can no longer be reassigned");
        }
        b.setMechanic(m);
        b.setStatus(BookingStatus.ASSIGNED);
        return bookings.save(b);
    }

    @GetMapping("/telematics")
    public List<TelematicsService.Alert> alerts() {
        return telematics.alerts();
    }
}
