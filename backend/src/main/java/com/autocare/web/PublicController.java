package com.autocare.web;

import com.autocare.model.ServiceMode;
import com.autocare.model.ServiceType;
import com.autocare.service.FileStorageService;
import com.autocare.service.PricingService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PublicController {
    private final PricingService pricing;
    private final FileStorageService storage;

    @GetMapping("/services")
    public List<Dtos.ServiceView> services() {
        return Arrays.stream(ServiceType.values()).map(Dtos.ServiceView::of).toList();
    }

    @GetMapping("/pricing/calendar")
    public List<PricingService.DayPrice> calendar(@RequestParam(defaultValue = "14") int days) {
        return pricing.calendar(Math.min(Math.max(days, 1), 31));
    }

    @GetMapping("/pricing/quote")
    public PricingService.Quote quote(@RequestParam ServiceType service, @RequestParam ServiceMode mode,
                                      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime slot) {
        return pricing.quote(service, mode, slot);
    }

    @GetMapping("/files/{name:.+}")
    public ResponseEntity<Resource> file(@PathVariable String name) throws IOException {
        Resource r = storage.load(name);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(storage.contentType(name))).body(r);
    }
}
