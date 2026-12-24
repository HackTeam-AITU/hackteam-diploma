package kz.aitu.hackteam.identity;

import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import kz.aitu.hackteam.audit.AuditLog;

@Service
public class UserService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final AuditLog auditLog;

    UserService(UserRepository users, PasswordEncoder passwordEncoder, AuditLog auditLog) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.auditLog = auditLog;
    }

    /** Self-registration never grants anything beyond the participant role. */
    @Transactional
    public User register(String email, String password, String fullName) {
        return create(email, password, fullName, Role.PARTICIPANT);
    }

    @Transactional
    User createFirstAdmin(String email, String password) {
        return create(email, password, "Administrator", Role.ADMIN);
    }

    @Transactional(readOnly = true)
    public User get(UUID id) {
        return users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    @Transactional(readOnly = true)
    public Page<User> list(Pageable pageable) {
        return users.findAll(pageable);
    }

    @Transactional
    public User changeRoles(UUID actorId, UUID userId, Set<Role> newRoles) {
        User user = get(userId);
        if (actorId.equals(userId) && !newRoles.contains(Role.ADMIN)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Administrators cannot remove their own ADMIN role");
        }
        Set<Role> oldRoles = user.getRoles();
        if (!oldRoles.equals(newRoles)) {
            user.replaceRoles(newRoles);
            auditLog.record(actorId, "USER_ROLES_CHANGED", userId,
                    new TreeSet<>(oldRoles) + " -> " + new TreeSet<>(newRoles));
        }
        return user;
    }

    private User create(String email, String password, String fullName, Role role) {
        try {
            return users.saveAndFlush(new User(email, passwordEncoder.encode(password), fullName, Set.of(role)));
        } catch (DataIntegrityViolationException ex) {
            // The unique constraint, not a prior lookup, is what holds under simultaneous registrations.
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered", ex);
        }
    }
}
