package com.autocare.web;

import com.autocare.model.AppUser;
import com.autocare.model.Booking;
import com.autocare.model.BookingStatus;
import com.autocare.model.JobProof;
import com.autocare.model.ProofKind;
import com.autocare.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/mechanic")
@RequiredArgsConstructor
public class MechanicController {
    private final JobService jobs;
    private final CurrentUser current;

    @GetMapping("/jobs")
    public List<Dtos.BookingView> myJobs(Authentication auth) {
        return jobs.jobsFor(current.of(auth)).stream()
                .map(b -> new Dtos.BookingView(b, jobs.proofsOf(b.getId()))).toList();
    }

    @GetMapping("/summary")
    public Dtos.MechanicSummary summary(Authentication auth) {
        AppUser m = current.of(auth);
        List<Booking> all = jobs.jobsFor(m);
        int earnings = all.stream().filter(b -> b.getStatus() == BookingStatus.COMPLETED).mapToInt(Booking::getMechanicPayout).sum();
        int open = (int) all.stream().filter(b -> b.getStatus() == BookingStatus.ASSIGNED || b.getStatus() == BookingStatus.IN_PROGRESS).count();
        int remaining = Math.max(0, JobService.TOOL_RECOVERY_TARGET - m.getToolRecoveryPaid());
        return new Dtos.MechanicSummary(m.getJobsCompleted(), m.getToolRecoveryPaid(), JobService.TOOL_RECOVERY_TARGET,
                (int) Math.ceil(remaining / (double) JobService.TOOL_FEE), earnings, open, m.isDepositPaid());
    }

    @PostMapping("/jobs/{id}/start")
    public Booking start(@PathVariable Long id, Authentication auth) {
        return jobs.start(id, current.of(auth));
    }

    @PostMapping(value = "/jobs/{id}/proof", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public JobProof proof(@PathVariable Long id, @RequestParam String partName, @RequestParam ProofKind kind,
                          @RequestParam MultipartFile file, Authentication auth) throws IOException {
        return jobs.addProof(id, current.of(auth), partName, kind, file);
    }

    @PostMapping("/jobs/{id}/complete")
    public Booking complete(@PathVariable Long id, Authentication auth) {
        return jobs.complete(id, current.of(auth));
    }
}
