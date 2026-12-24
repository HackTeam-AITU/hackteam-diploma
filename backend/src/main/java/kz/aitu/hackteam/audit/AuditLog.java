package kz.aitu.hackteam.audit;

import java.util.UUID;

import jakarta.persistence.EntityManager;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AuditLog {

    private final EntityManager entityManager;

    AuditLog(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    /** Joins the caller's transaction, so an action and its audit record are saved or rolled back together. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void record(UUID actorId, String action, UUID targetId, String details) {
        entityManager.persist(new AuditEvent(actorId, action, targetId, details));
    }
}
