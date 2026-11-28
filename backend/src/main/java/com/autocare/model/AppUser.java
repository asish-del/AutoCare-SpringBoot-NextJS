package com.autocare.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor
public class AppUser {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @JsonIgnore
    @Column(nullable = false)
    private String passwordHash;

    private String phone;
    private String city;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    // Mechanic-only fields (micro-franchise model)
    private String asdcCertId;
    private boolean depositPaid;      // refundable Rs 1,000 deposit verified by admin
    private int jobsCompleted;
    private int toolRecoveryPaid;     // Rs recovered so far through Rs 100 per-job fee
    private boolean active = true;
}
