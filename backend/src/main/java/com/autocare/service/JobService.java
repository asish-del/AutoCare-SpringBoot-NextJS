package com.autocare.service;

import com.autocare.model.*;
import com.autocare.repo.BookingRepository;
import com.autocare.repo.JobProofRepository;
import com.autocare.repo.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

/** Mechanic job lifecycle including the Digital Quality Assurance Gateway and Pay-Per-Job tool recovery. */
@Service
@RequiredArgsConstructor
public class JobService {
    public static final double COMMISSION_RATE = 0.15;
    public static final int TOOL_FEE = 100;
    public static final int TOOL_RECOVERY_TARGET = 4500;   // 45 jobs x Rs 100 (+ Rs 1,000 refundable deposit = Rs 5,500 kit)

    private final BookingService bookingService;
    private final BookingRepository bookings;
    private final JobProofRepository proofs;
    private final UserRepository users;
    private final FileStorageService storage;

    public List<Booking> jobsFor(AppUser mechanic) {
        return bookings.findByMechanicAndStatusNotOrderBySlotAsc(mechanic, BookingStatus.CANCELLED);
    }

    private Booking owned(Long id, AppUser m) {
        Booking b = bookingService.get(id);
        if (b.getMechanic() == null || !b.getMechanic().getId().equals(m.getId())) {
            throw new IllegalStateException("This job is not assigned to you");
        }
        return b;
    }

    @Transactional
    public Booking start(Long id, AppUser m) {
        Booking b = owned(id, m);
        if (b.getStatus() != BookingStatus.ASSIGNED) throw new IllegalStateException("Job cannot be started from status " + b.getStatus());
        b.setStatus(BookingStatus.IN_PROGRESS);
        return bookings.save(b);
    }

    @Transactional
    public JobProof addProof(Long id, AppUser m, String partName, ProofKind kind, MultipartFile file) throws IOException {
        Booking b = owned(id, m);
        if (b.getStatus() != BookingStatus.IN_PROGRESS) throw new IllegalStateException("Start the job before uploading proof");
        JobProof p = new JobProof();
        p.setBookingId(b.getId());
        p.setPartName(partName.trim());
        p.setKind(kind);
        p.setFilePath(storage.save(file));
        p.setContentType(file.getContentType());
        p.setUploadedAt(LocalDateTime.now());
        return proofs.save(p);
    }

    @Transactional
    public Booking complete(Long id, AppUser m) {
        Booking b = owned(id, m);
        if (b.getStatus() != BookingStatus.IN_PROGRESS) throw new IllegalStateException("Job is not in progress");
        // Quality gateway: no completion and no payout without old-part AND new-part proof
        if (!proofs.existsByBookingIdAndKind(id, ProofKind.OLD_PART) || !proofs.existsByBookingIdAndKind(id, ProofKind.NEW_PART)) {
            throw new IllegalStateException("Upload old-part and new-part proof before completing the job");
        }
        int commission = (int) Math.round(b.getLabourAmount() * COMMISSION_RATE);
        int toolFee = m.getToolRecoveryPaid() < TOOL_RECOVERY_TARGET ? TOOL_FEE : 0;
        b.setCommission(commission);
        b.setToolFee(toolFee);
        b.setMechanicPayout(b.getLabourAmount() - commission - toolFee);
        b.setStatus(BookingStatus.COMPLETED);
        b.setCompletedAt(LocalDateTime.now());
        m.setJobsCompleted(m.getJobsCompleted() + 1);
        m.setToolRecoveryPaid(m.getToolRecoveryPaid() + toolFee);
        users.save(m);
        return bookings.save(b);
    }

    public List<JobProof> proofsOf(Long bookingId) {
        return proofs.findByBookingId(bookingId);
    }
}
