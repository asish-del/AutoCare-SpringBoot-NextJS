package com.autocare.repo;

import com.autocare.model.AppUser;
import com.autocare.model.Booking;
import com.autocare.model.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByCustomerOrderByCreatedAtDesc(AppUser customer);
    List<Booking> findByMechanicAndStatusNotOrderBySlotAsc(AppUser mechanic, BookingStatus status);
    List<Booking> findAllByOrderByCreatedAtDesc();
    List<Booking> findByStatus(BookingStatus status);
    long countByStatus(BookingStatus status);
    long countBySlotBetweenAndStatusNot(LocalDateTime from, LocalDateTime to, BookingStatus status);
    long countByMechanicAndSlotBetweenAndStatusNot(AppUser mechanic, LocalDateTime from, LocalDateTime to, BookingStatus status);
    boolean existsByMechanicAndSlotAndStatusNot(AppUser mechanic, LocalDateTime slot, BookingStatus status);
}
