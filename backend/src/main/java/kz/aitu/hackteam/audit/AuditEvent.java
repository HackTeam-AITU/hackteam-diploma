package kz.aitu.hackteam.audit;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** A security-relevant action. Append-only: there are no setters and no update path. */
@Entity
@Table(name = "audit_events")
class AuditEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Instant occurredAt;

    private UUID actorId;

    private String action;

    private UUID targetId;

    private String details;

    protected AuditEvent() {
    }

    AuditEvent(UUID actorId, String action, UUID targetId, String details) {
        this.occurredAt = Instant.now();
        this.actorId = actorId;
        this.action = action;
        this.targetId = targetId;
        this.details = details;
    }
}
