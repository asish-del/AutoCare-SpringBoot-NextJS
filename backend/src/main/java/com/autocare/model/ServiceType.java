package com.autocare.model;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/** Service catalogue. basePrice is the customer price (labour + genuine parts); labour is the mechanic's labour share. */
@Getter
@RequiredArgsConstructor
public enum ServiceType {
    OIL_FILTER_CHANGE("Engine Oil & Filter Change", 1500, 600),
    AIR_FILTER("Air Filter Replacement", 700, 250),
    BRAKE_PAD("Brake Pad Replacement", 2600, 900),
    BATTERY_CHECK("Battery Health Check & Terminal Service", 450, 300),
    AC_SERVICE("AC Service", 1900, 1000),
    GENERAL_SERVICE("General Periodic Service", 3800, 1000);

    private final String label;
    private final int basePrice;
    private final int labour;
}
