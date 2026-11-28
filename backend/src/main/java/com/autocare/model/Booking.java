package com.autocare.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter @Setter @NoArgsConstructor
public class Booking {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private AppUser customer;

    @ManyToOne
    private AppUser mechanic;

    private String carMake;
    private String carModel;
    private String regNo;

    @Enumerated(EnumType.STRING)
    private ServiceType serviceType;

    @Enumerated(EnumType.STRING)
    @Column(name = "service_mode")
    private ServiceMode serviceMode;

    private LocalDateTime slot;
    private String address;

    private int price;          // dynamic price charged to the customer
    private int labourAmount;   // labour part used for commission calculation

    @Enumerated(EnumType.STRING)
    private BookingStatus status;

    private int commission;
    private int toolFee;
    private int mechanicPayout;

    private LocalDateTime createdAt;
    private LocalDateTime completedAt;

    @JsonProperty("serviceLabel")
    public String serviceLabel() {
        return serviceType == null ? null : serviceType.getLabel();
    }
}
