package com.autocare.repo;

import com.autocare.model.JobProof;
import com.autocare.model.ProofKind;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobProofRepository extends JpaRepository<JobProof, Long> {
    List<JobProof> findByBookingId(Long bookingId);
    boolean existsByBookingIdAndKind(Long bookingId, ProofKind kind);
}
