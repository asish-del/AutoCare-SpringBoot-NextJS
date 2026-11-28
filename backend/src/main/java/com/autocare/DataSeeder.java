package com.autocare;

import com.autocare.model.*;
import com.autocare.repo.UserRepository;
import com.autocare.service.BookingService;
import com.autocare.web.Dtos;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

/** Creates demo accounts on first start: admin, three approved mechanics and one customer. */
@Component
public class DataSeeder implements CommandLineRunner {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final BookingService bookings;

    public DataSeeder(UserRepository users, PasswordEncoder encoder, BookingService bookings) {
        this.users = users;
        this.encoder = encoder;
        this.bookings = bookings;
    }

    private AppUser make(String name, String email, String pass, Role role, String city, String cert) {
        AppUser u = new AppUser();
        u.setName(name);
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(pass));
        u.setRole(role);
        u.setCity(city);
        u.setPhone("98480" + Math.abs(email.hashCode() % 90000 + 10000));
        u.setAsdcCertId(cert);
        u.setDepositPaid(role == Role.MECHANIC);
        return users.save(u);
    }

    @Override
    public void run(String... args) {
        if (users.count() > 0) return;
        make("Platform Admin", "admin@autocare.in", "Admin@123", Role.ADMIN, "Bhimavaram", null);
        make("Ravi Kumar", "mechanic@autocare.in", "Mechanic@123", Role.MECHANIC, "Bhimavaram", "ASDC-AP-1001");
        make("Suresh Babu", "suresh@autocare.in", "Mechanic@123", Role.MECHANIC, "Bhimavaram", "ASDC-AP-1002");
        make("Anil Reddy", "anil@autocare.in", "Mechanic@123", Role.MECHANIC, "Bhimavaram", "ASDC-AP-1003");
        AppUser c = make("Demo Customer", "customer@autocare.in", "Customer@123", Role.CUSTOMER, "Bhimavaram", null);

        LocalDate d = LocalDate.now().plusDays(2);
        bookings.create(c, new Dtos.BookingReq(ServiceType.GENERAL_SERVICE, ServiceMode.DOORSTEP,
                d.atTime(10, 0), "Tata", "Nexon", "AP39AB1234", "Flat 12, Greenfields Apartments, Bhimavaram"));
        bookings.create(c, new Dtos.BookingReq(ServiceType.OIL_FILTER_CHANGE, ServiceMode.DOORSTEP,
                d.plusDays(1).atTime(14, 0), "Maruti Suzuki", "Swift", "AP37CD5678", "Opp. Municipal Park, Bhimavaram"));
    }
}
