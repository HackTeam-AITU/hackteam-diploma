package kz.aitu.hackteam.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import kz.aitu.hackteam.EmbeddedPostgresConfig;

/** VT-xx numbers refer to the scenarios in docs/evaluation-plan.md. */
@SpringBootTest(properties = {"hackteam.admin.email=admin@example.test", "hackteam.admin.password=test-admin-password"})
@AutoConfigureMockMvc
@Import(EmbeddedPostgresConfig.class)
class IdentityApiTest {

    private static final String ADMIN_EMAIL = "admin@example.test";
    private static final String ADMIN_PASSWORD = "test-admin-password";
    private static final String PASSWORD = "test-user-password";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JdbcClient jdbc;

    @Autowired
    private FirstAdminInitializer firstAdminInitializer;

    @BeforeEach
    void removeEveryoneExceptAdmin() {
        jdbc.sql("delete from audit_events").update();
        jdbc.sql("delete from users where email <> ?").param(ADMIN_EMAIL).update();
    }

    @Test
    @DisplayName("VT-01: registration creates a participant and ignores requested roles")
    void registrationCreatesParticipant() throws Exception {
        send("/api/v1/auth/register", """
                {"email": "Student@Example.test", "password": "%s", "fullName": "Test Student", "roles": ["ADMIN"]}
                """.formatted(PASSWORD))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("student@example.test"))
                .andExpect(jsonPath("$.roles", contains("PARTICIPANT")))
                .andExpect(content().string(not(containsString("assword"))));

        String storedHash = jdbc.sql("select password_hash from users where email = 'student@example.test'")
                .query(String.class).single();
        assertThat(storedHash).startsWith("{bcrypt}").doesNotContain(PASSWORD);
    }

    @Test
    @DisplayName("VT-02: a registered email is rejected regardless of letter case")
    void duplicateEmailIsRejected() throws Exception {
        register("student@example.test").andExpect(status().isCreated());
        register("STUDENT@example.test").andExpect(status().isConflict());
    }

    @Test
    @DisplayName("VT-02: simultaneous registrations with one email create one account")
    void simultaneousRegistrationsCreateOneAccount() throws Exception {
        Callable<Integer> attempt = () -> register("student@example.test").andReturn().getResponse().getStatus();
        try (var executor = Executors.newFixedThreadPool(4)) {
            List<Integer> statuses = new ArrayList<>();
            for (var result : executor.invokeAll(List.of(attempt, attempt, attempt, attempt))) {
                statuses.add(result.get());
            }
            assertThat(statuses).containsExactlyInAnyOrder(201, 409, 409, 409);
        }
    }

    @Test
    @DisplayName("VT-02: invalid registration data names the wrong fields")
    void invalidRegistrationIsRejected() throws Exception {
        send("/api/v1/auth/register", """
                {"email": "not-an-email", "password": "short", "fullName": " "}
                """)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").exists())
                .andExpect(jsonPath("$.errors.fullName").exists());
    }

    @Test
    @DisplayName("VT-02: a password beyond the BCrypt limit is a validation error, not a server error")
    void tooLongCyrillicPasswordIsRejected() throws Exception {
        send("/api/v1/auth/register", """
                {"email": "student@example.test", "password": "%s", "fullName": "Test Student"}
                """.formatted("я".repeat(37)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.password").exists());
    }

    @Test
    @DisplayName("VT-03: login opens a session under a new session id")
    void loginOpensSession() throws Exception {
        register("student@example.test");
        MockHttpSession before = new MockHttpSession();
        String idBefore = before.getId();

        mvc.perform(post("/api/v1/auth/login").with(csrf()).session(before)
                        .with(request -> {
                            request.setRequestedSessionId(idBefore);
                            return request;
                        })
                        .contentType(MediaType.APPLICATION_JSON).content(credentials("Student@example.test", PASSWORD)))
                .andExpect(status().isOk());

        assertThat(before.getId()).isNotEqualTo(idBefore);
        mvc.perform(get("/api/v1/auth/me").session(before))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("student@example.test"));
    }

    @Test
    @DisplayName("VT-04: a wrong password and an unknown email look the same")
    void failedLoginDoesNotRevealAccounts() throws Exception {
        register("student@example.test");

        String wrongPassword = send("/api/v1/auth/login", credentials("student@example.test", "wrong-password"))
                .andExpect(status().isUnauthorized()).andReturn().getResponse().getContentAsString();
        String unknownEmail = send("/api/v1/auth/login", credentials("nobody@example.test", "wrong-password"))
                .andExpect(status().isUnauthorized()).andReturn().getResponse().getContentAsString();

        assertThat(wrongPassword).isEqualTo(unknownEmail).contains("Invalid email or password");
    }

    @Test
    @DisplayName("VT-05: a session cannot be used after logout")
    void logoutEndsSession() throws Exception {
        register("student@example.test");
        MockHttpSession session = login("student@example.test", PASSWORD);

        mvc.perform(post("/api/v1/auth/logout").with(csrf()).session(session)).andExpect(status().isNoContent());

        assertThat(session.isInvalid()).isTrue();
        mvc.perform(get("/api/v1/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("NVT-02: a state-changing request without a CSRF token is rejected")
    void csrfTokenIsRequired() throws Exception {
        mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON).content(credentials(ADMIN_EMAIL, ADMIN_PASSWORD)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("VT-06, VT-49: a participant cannot use administration or promote themselves")
    void participantCannotAdministrate() throws Exception {
        register("student@example.test");
        MockHttpSession session = login("student@example.test", PASSWORD);

        mvc.perform(get("/api/v1/admin/users").session(session)).andExpect(status().isForbidden());
        changeRoles(session, idOf("student@example.test"), "ADMIN").andExpect(status().isForbidden());
        assertThat(rolesOf("student@example.test")).containsExactly("PARTICIPANT");
    }

    @Test
    @DisplayName("VT-48, VT-52: a role change is audited and applies to an already open session")
    void roleChangeAppliesImmediatelyAndIsAudited() throws Exception {
        register("student@example.test");
        UUID studentId = idOf("student@example.test");
        MockHttpSession student = login("student@example.test", PASSWORD);
        MockHttpSession admin = login(ADMIN_EMAIL, ADMIN_PASSWORD);

        changeRoles(admin, studentId, "PARTICIPANT", "ADMIN")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roles", contains("PARTICIPANT", "ADMIN")));
        mvc.perform(get("/api/v1/admin/users").session(student)).andExpect(status().isOk());

        changeRoles(admin, studentId, "PARTICIPANT").andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/users").session(student)).andExpect(status().isForbidden());

        assertThat(jdbc.sql("select details from audit_events where actor_id = ? and target_id = ? order by id")
                .params(idOf(ADMIN_EMAIL), studentId).query(String.class).list())
                .containsExactly("[PARTICIPANT] -> [PARTICIPANT, ADMIN]", "[PARTICIPANT, ADMIN] -> [PARTICIPANT]");
    }

    @Test
    @DisplayName("FR-56: administrators cannot lock themselves out")
    void adminCannotRemoveOwnAdminRole() throws Exception {
        MockHttpSession admin = login(ADMIN_EMAIL, ADMIN_PASSWORD);

        changeRoles(admin, idOf(ADMIN_EMAIL), "PARTICIPANT").andExpect(status().isConflict());
        assertThat(rolesOf(ADMIN_EMAIL)).containsExactly("ADMIN");
    }

    @Test
    @DisplayName("FR-56: a restart does not create a second administrator")
    void restartKeepsSingleAdmin() {
        firstAdminInitializer.run(null);

        assertThat(jdbc.sql("select count(*) from user_roles where role = ?").param("ADMIN").query(Integer.class).single())
                .isEqualTo(1);
    }

    @Test
    @DisplayName("NFR-04: an unknown sort property is a client error")
    void unknownSortPropertyIsRejected() throws Exception {
        MockHttpSession admin = login(ADMIN_EMAIL, ADMIN_PASSWORD);

        mvc.perform(get("/api/v1/admin/users?sort=nope").session(admin)).andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("FR-05: a session of a deleted account stops working")
    void deletedAccountLosesAccess() throws Exception {
        register("student@example.test");
        MockHttpSession session = login("student@example.test", PASSWORD);
        jdbc.sql("delete from users where email = 'student@example.test'").update();

        mvc.perform(get("/api/v1/auth/me").session(session)).andExpect(status().isUnauthorized());
    }

    private ResultActions send(String path, String json) throws Exception {
        return mvc.perform(post(path).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private ResultActions register(String email) throws Exception {
        return send("/api/v1/auth/register", """
                {"email": "%s", "password": "%s", "fullName": "Test Student"}
                """.formatted(email, PASSWORD));
    }

    private MockHttpSession login(String email, String password) throws Exception {
        return (MockHttpSession) send("/api/v1/auth/login", credentials(email, password))
                .andExpect(status().isOk()).andReturn().getRequest().getSession(false);
    }

    private ResultActions changeRoles(MockHttpSession session, UUID userId, String... roles) throws Exception {
        return mvc.perform(put("/api/v1/admin/users/{id}/roles", userId).with(csrf()).session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"roles\": [\"" + String.join("\", \"", roles) + "\"]}"));
    }

    private static String credentials(String email, String password) {
        return "{\"email\": \"%s\", \"password\": \"%s\"}".formatted(email, password);
    }

    private UUID idOf(String email) {
        return jdbc.sql("select id from users where email = ?").param(email).query(UUID.class).single();
    }

    private List<String> rolesOf(String email) {
        return jdbc.sql("select role from user_roles where user_id = ?").param(idOf(email)).query(String.class).list();
    }
}
