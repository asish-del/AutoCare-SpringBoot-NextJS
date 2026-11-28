package com.autocare.service;

import com.autocare.model.AppUser;
import com.autocare.model.BookingStatus;
import com.autocare.model.Role;
import com.autocare.repo.BookingRepository;
import com.autocare.repo.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

/** Automated dispatch: pick the approved mechanic with the lightest load who is free at the requested slot. */
@Service
@RequiredArgsConstructor
public class DispatchService {
    public static final int MAX_JOBS_PER_DAY = 4;

    private final UserRepository users;
    private final BookingRepository bookings;

    public Optional<AppUser> pickMechanic(LocalDateTime slot) {
        LocalDateTime from = slot.toLocalDate().atStartOfDay();
        LocalDateTime to = from.plusDays(1);
        return users.findByRole(Role.MECHANIC).stream()
                .filter(m -> m.isActive() && m.isDepositPaid())
                .filter(m -> !bookings.existsByMechanicAndSlotAndStatusNot(m, slot, BookingStatus.CANCELLED))
                .map(m -> Map.entry(m, bookings.countByMechanicAndSlotBetweenAndStatusNot(m, from, to, BookingStatus.CANCELLED)))
                .filter(e -> e.getValue() < MAX_JOBS_PER_DAY)
                .min(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey);
    }
}
