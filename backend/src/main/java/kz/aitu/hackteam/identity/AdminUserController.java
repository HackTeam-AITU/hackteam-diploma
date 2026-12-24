package kz.aitu.hackteam.identity;

import java.util.Set;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.web.PagedModel;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.tags.Tag;

/** Restricted to administrators by the /api/v1/admin/** rule in SecurityConfig. */
@RestController
@RequestMapping("/api/v1/admin/users")
@Tag(name = "Administration")
class AdminUserController {

    private final UserService userService;

    AdminUserController(UserService userService) {
        this.userService = userService;
    }

    record ChangeRolesRequest(@NotEmpty Set<Role> roles) {
    }

    @GetMapping
    PagedModel<UserResponse> list(@ParameterObject @PageableDefault(sort = "email") Pageable pageable) {
        return new PagedModel<>(userService.list(pageable).map(UserResponse::of));
    }

    @PutMapping("/{id}/roles")
    UserResponse changeRoles(@AuthenticationPrincipal AccountPrincipal admin, @PathVariable UUID id,
            @Valid @RequestBody ChangeRolesRequest body) {
        return UserResponse.of(userService.changeRoles(admin.getId(), id, body.roles()));
    }
}
