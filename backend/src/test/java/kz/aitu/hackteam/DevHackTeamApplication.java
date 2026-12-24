package kz.aitu.hackteam;

import org.springframework.boot.SpringApplication;

/** Starts the application on a temporary database: {@code ./mvnw spring-boot:test-run}. Data is lost on exit. */
public class DevHackTeamApplication {

    public static void main(String[] args) {
        SpringApplication.from(HackTeamApplication::main).with(EmbeddedPostgresConfig.class).run(args);
    }
}
