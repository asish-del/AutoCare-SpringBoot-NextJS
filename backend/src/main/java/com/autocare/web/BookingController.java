package com.autocare.web;

import com.autocare.model.AppUser;
import com.autocare.model.Booking;
import com.autocare.model.Role;
import com.autocare.service.BookingService;
import com.autocare.service.JobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {
    private final BookingService bookings;
    private final JobService jobs;
    private final CurrentUser current;

    @PostMapping
    public Booking create(@Valid @RequestBody Dtos.BookingReq r, Authentication auth) {
        return bookings.create(current.of(auth), r);
    }

    @GetMapping("/my")
    public List<Dtos.BookingView> mine(Authentication auth) {
        return bookings.forCustomer(current.of(auth)).stream()
                .map(b -> new Dtos.BookingView(b, jobs.proofsOf(b.getId()))).toList();
    }

    @GetMapping("/{id}")
    public Dtos.BookingView one(@PathVariable Long id, Authentication auth) {
        AppUser u = current.of(auth);
        Booking b = bookings.get(id);
        if (u.getRole() != Role.ADMIN && !b.getCustomer().getId().equals(u.getId())) {
            throw new IllegalStateException("Not allowed");
        }
        return new Dtos.BookingView(b, jobs.proofsOf(id));
    }

    @PostMapping("/{id}/cancel")
    public Booking cancel(@PathVariable Long id, Authentication auth) {
        return bookings.cancel(id, current.of(auth));
    }
}
