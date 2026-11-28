package com.autocare.web;

import com.autocare.model.AppUser;
import com.autocare.model.Role;
import com.autocare.repo.UserRepository;
import com.autocare.security.JwtService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    @PostMapping("/register")
    public Dtos.AuthRes register(@Valid @RequestBody Dtos.RegisterReq r) {
        if (r.role() == Role.ADMIN) throw new IllegalArgumentException("Admin accounts cannot be self-registered");
        if (users.existsByEmail(r.email().toLowerCase())) throw new IllegalArgumentException("Email is already registered");
        if (r.role() == Role.MECHANIC && (r.asdcCertId() == null || r.asdcCertId().isBlank())) {
            throw new IllegalArgumentException("ASDC certificate ID is required for mechanics");
        }
        AppUser u = new AppUser();
        u.setName(r.name().trim());
        u.setEmail(r.email().toLowerCase());
        u.setPasswordHash(encoder.encode(r.password()));
        u.setPhone(r.phone());
        u.setCity(r.city());
        u.setRole(r.role());
        u.setAsdcCertId(r.asdcCertId());
        users.save(u);
        return new Dtos.AuthRes(jwt.generate(u), Dtos.UserView.of(u));
    }

    @PostMapping("/login")
    public Dtos.AuthRes login(@Valid @RequestBody Dtos.LoginReq r) {
        AppUser u = users.findByEmail(r.email().toLowerCase().trim())
                .filter(x -> x.isActive() && encoder.matches(r.password(), x.getPasswordHash()))
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));
        return new Dtos.AuthRes(jwt.generate(u), Dtos.UserView.of(u));
    }
}
