package com.autocare.web;

import com.autocare.model.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public final class Dtos {
    private Dtos() {}

    public record RegisterReq(@NotBlank String name, @NotBlank @Email String email,
                              @NotBlank @Size(min = 6, message = "Password must be at least 6 characters") String password,
                              String phone, String city, @NotNull Role role, String asdcCertId) {}

    public record LoginReq(@NotBlank String email, @NotBlank String password) {}

    public record UserView(Long id, String name, String email, Role role, String city) {
        public static UserView of(AppUser u) {
            return new UserView(u.getId(), u.getName(), u.getEmail(), u.getRole(), u.getCity());
        }
    }

    public record AuthRes(String token, UserView user) {}

    public record BookingReq(@NotNull ServiceType serviceType, @NotNull ServiceMode serviceMode,
                             @NotNull LocalDateTime slot, @NotBlank String carMake, @NotBlank String carModel,
                             @NotBlank String regNo, String address) {}

    public record BookingView(Booking booking, List<JobProof> proofs) {}

    public record ServiceView(String code, String label, int basePrice, int labour) {
        public static ServiceView of(ServiceType t) {
            return new ServiceView(t.name(), t.getLabel(), t.getBasePrice(), t.getLabour());
        }
    }

    public record MechanicSummary(int jobsCompleted, int toolRecoveryPaid, int toolRecoveryTarget,
                                  int jobsToOwnTools, int totalEarnings, int openJobs, boolean approved) {}

    public record AdminStats(long totalBookings, long completed, long inProgress, long pending,
                             long bookingsToday, int capacityTodayPercent, int grossRevenue,
                             int platformEarnings, long activeMechanics) {}
}
