package kz.aitu.hackteam.identity;

import java.util.UUID;

import org.springframework.security.core.authority.AuthorityUtils;

/** The authenticated user as other modules see it: {@code @AuthenticationPrincipal AccountPrincipal}. */
public class AccountPrincipal extends org.springframework.security.core.userdetails.User {

    private final UUID id;

    AccountPrincipal(User user) {
        super(user.getEmail(), user.getPasswordHash(), AuthorityUtils.createAuthorityList(
                user.getRoles().stream().map(role -> "ROLE_" + role.name()).toList()));
        this.id = user.getId();
    }

    public UUID getId() {
        return id;
    }
}
