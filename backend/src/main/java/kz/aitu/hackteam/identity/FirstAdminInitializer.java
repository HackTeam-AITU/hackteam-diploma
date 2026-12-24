package kz.aitu.hackteam.identity;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** Creates the first administrator from configuration, because nobody can grant that role yet. */
@Component
class FirstAdminInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(FirstAdminInitializer.class);

    private final UserRepository users;
    private final UserService userService;
    private final String email;
    private final String password;

    FirstAdminInitializer(UserRepository users, UserService userService,
            @Value("${hackteam.admin.email}") String email, @Value("${hackteam.admin.password}") String password) {
        this.users = users;
        this.userService = userService;
        this.email = email;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (email.isBlank() || password.isBlank() || users.existsByRolesContaining(Role.ADMIN)) {
            return;
        }
        userService.createFirstAdmin(email, password);
        log.info("Created the first administrator account");
    }
}
