package kz.aitu.hackteam.identity;

import java.util.List;
import java.util.UUID;

public record UserResponse(UUID id, String email, String fullName, List<Role> roles) {

    static UserResponse of(User user) {
        return new UserResponse(user.getId(), user.getEmail(), user.getFullName(),
                user.getRoles().stream().sorted().toList());
    }
}
