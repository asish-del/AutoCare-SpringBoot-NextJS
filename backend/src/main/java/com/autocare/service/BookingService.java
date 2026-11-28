package com.autocare.service;

import com.autocare.model.*;
import com.autocare.repo.BookingRepository;
import com.autocare.web.Dtos;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class BookingService {
    private final BookingRepository bookings;
    private final PricingService pricing;
    private final DispatchService dispatch;

    @Transactional
    public Booking create(AppUser customer, Dtos.BookingReq r) {
        if (r.slot().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Please choose a slot in the future");
        }
        if (r.serviceMode() == ServiceMode.DOORSTEP && (r.address() == null || r.address().isBlank())) {
            throw new IllegalArgumentException("Address is required for doorstep service");
        }
        Booking b = new Booking();
        b.setCustomer(customer);
        b.setCarMake(r.carMake().trim());
        b.setCarModel(r.carModel().trim());
        b.setRegNo(r.regNo().trim().toUpperCase());
        b.setServiceType(r.serviceType());
        b.setServiceMode(r.serviceMode());
        b.setSlot(r.slot());
        b.setAddress(r.address());
        b.setPrice(pricing.quote(r.serviceType(), r.serviceMode(), r.slot()).finalPrice());
        b.setLabourAmount(r.serviceType().getLabour());
        b.setStatus(BookingStatus.REQUESTED);
        b.setCreatedAt(LocalDateTime.now());
        if (r.serviceMode() == ServiceMode.DOORSTEP) {
            dispatch.pickMechanic(r.slot()).ifPresent(m -> {
                b.setMechanic(m);
                b.setStatus(BookingStatus.ASSIGNED);
            });
        }
        return bookings.save(b);
    }

    public List<Booking> forCustomer(AppUser customer) {
        return bookings.findByCustomerOrderByCreatedAtDesc(customer);
    }

    public Booking get(Long id) {
        return bookings.findById(id).orElseThrow(() -> new NoSuchElementException("Booking not found"));
    }

    @Transactional
    public Booking cancel(Long id, AppUser user) {
        Booking b = get(id);
        boolean owner = b.getCustomer().getId().equals(user.getId());
        if (!owner && user.getRole() != Role.ADMIN) throw new IllegalStateException("Not allowed");
        if (b.getStatus() != BookingStatus.REQUESTED && b.getStatus() != BookingStatus.ASSIGNED) {
            throw new IllegalStateException("Only pending bookings can be cancelled");
        }
        b.setStatus(BookingStatus.CANCELLED);
        return bookings.save(b);
    }
}
