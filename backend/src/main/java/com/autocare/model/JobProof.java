package com.autocare.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Photo/video evidence of an old or new genuine part (Digital Quality Assurance Gateway). */
@Entity
@Getter @Setter @NoArgsConstructor
public class JobProof {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long bookingId;
    private String partName;

    @Enumerated(EnumType.STRING)
    private ProofKind kind;

    private String filePath;      // stored file name, served by /api/files/{name}
    private String contentType;
    private LocalDateTime uploadedAt;
}
