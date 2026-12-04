package utez.taskpilot.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.User;
import utez.taskpilot.repository.RoleRepository;
import utez.taskpilot.repository.UserRepository;
import utez.taskpilot.security.JwtService;

@SpringBootTest
@AutoConfigureMockMvc
class AdminUserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @BeforeEach
    void cleanUsers() {
        userRepository.deleteAll();
    }

    @Test
    void rejectsUserRoleFromAdminEndpoints() throws Exception {
        User user = createUser("user@example.com", RoleName.USER, true);

        mockMvc.perform(get("/api/v1/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanListAndReadUsers() throws Exception {
        User admin = createUser("admin@example.com", RoleName.ADMIN, true);
        createUser("user@example.com", RoleName.USER, true);

        mockMvc.perform(get("/api/v1/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, bearer(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].passwordHash").doesNotExist());

        mockMvc.perform(get("/api/v1/admin/users/" + admin.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("admin@example.com"));
    }

    @Test
    void adminCannotEditOrAssignRoles() throws Exception {
        User admin = createUser("admin@example.com", RoleName.ADMIN, true);
        User target = createUser("user@example.com", RoleName.USER, true);

        mockMvc.perform(put("/api/v1/admin/users/" + target.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Nombre Nuevo",
                                  "email": "nuevo@example.com"
                                }
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/v1/admin/users/" + target.getId() + "/role")
                        .header(HttpHeaders.AUTHORIZATION, bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "role": "ADMIN"
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void superAdminCanEditUser() throws Exception {
        User superAdmin = createUser("root@example.com", RoleName.SUPERADMIN, true);
        User target = createUser("user@example.com", RoleName.USER, true);

        mockMvc.perform(put("/api/v1/admin/users/" + target.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(superAdmin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Usuario Editado",
                                  "email": "EDITADO@Example.com"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Usuario Editado"))
                .andExpect(jsonPath("$.email").value("editado@example.com"));

        assertThat(userRepository.findByEmail("editado@example.com")).isPresent();
    }

    @Test
    void rejectsDuplicateEmailWhenEditingUser() throws Exception {
        User superAdmin = createUser("root@example.com", RoleName.SUPERADMIN, true);
        createUser("ocupado@example.com", RoleName.USER, true);
        User target = createUser("user@example.com", RoleName.USER, true);

        mockMvc.perform(put("/api/v1/admin/users/" + target.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(superAdmin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Usuario Editado",
                                  "email": "ocupado@example.com"
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_ALREADY_REGISTERED"));
    }

    @Test
    void superAdminCanAssignRoles() throws Exception {
        User superAdmin = createUser("root@example.com", RoleName.SUPERADMIN, true);
        User target = createUser("user@example.com", RoleName.USER, true);

        mockMvc.perform(patch("/api/v1/admin/users/" + target.getId() + "/role")
                        .header(HttpHeaders.AUTHORIZATION, bearer(superAdmin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "role": "ADMIN"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ADMIN"));

        assertThat(userRepository.findById(target.getId()).orElseThrow().getRole().getName())
                .isEqualTo(RoleName.ADMIN);
    }

    @Test
    void adminCanDeactivateRegularUser() throws Exception {
        User admin = createUser("admin@example.com", RoleName.ADMIN, true);
        User target = createUser("user@example.com", RoleName.USER, true);

        mockMvc.perform(patch("/api/v1/admin/users/" + target.getId() + "/status")
                        .header(HttpHeaders.AUTHORIZATION, bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "enabled": false
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enabled").value(false));

        mockMvc.perform(get("/api/v1/auth/me")
                        .header(HttpHeaders.AUTHORIZATION, bearer(target)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminCannotDeactivateSuperAdmin() throws Exception {
        User admin = createUser("admin@example.com", RoleName.ADMIN, true);
        User superAdmin = createUser("root@example.com", RoleName.SUPERADMIN, true);

        mockMvc.perform(patch("/api/v1/admin/users/" + superAdmin.getId() + "/status")
                        .header(HttpHeaders.AUTHORIZATION, bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "enabled": false
                                }
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN_OPERATION"));
    }

    @Test
    void cannotDeactivateLastActiveSuperAdmin() throws Exception {
        User superAdmin = createUser("root@example.com", RoleName.SUPERADMIN, true);

        mockMvc.perform(patch("/api/v1/admin/users/" + superAdmin.getId() + "/status")
                        .header(HttpHeaders.AUTHORIZATION, bearer(superAdmin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "enabled": false
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("LAST_SUPERADMIN"));
    }

    @Test
    void cannotRemoveRoleFromLastActiveSuperAdmin() throws Exception {
        User superAdmin = createUser("root@example.com", RoleName.SUPERADMIN, true);

        mockMvc.perform(patch("/api/v1/admin/users/" + superAdmin.getId() + "/role")
                        .header(HttpHeaders.AUTHORIZATION, bearer(superAdmin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "role": "ADMIN"
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("LAST_SUPERADMIN"));
    }

    @Test
    void returnsNotFoundForUnknownUser() throws Exception {
        User superAdmin = createUser("root@example.com", RoleName.SUPERADMIN, true);

        mockMvc.perform(get("/api/v1/admin/users/999999")
                        .header(HttpHeaders.AUTHORIZATION, bearer(superAdmin)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("USER_NOT_FOUND"));
    }

    @Test
    void superAdminCanCreateUserWithRole() throws Exception {
        User superAdmin = createUser("root@example.com", RoleName.SUPERADMIN, true);

        mockMvc.perform(post("/api/v1/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, bearer(superAdmin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Nueva Admin",
                                  "email": "NUEVA@Example.com",
                                  "password": "Clave1234",
                                  "role": "ADMIN"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Nueva Admin"))
                .andExpect(jsonPath("$.email").value("nueva@example.com"))
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(jsonPath("$.enabled").value(true))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        assertThat(userRepository.findByEmail("nueva@example.com").orElseThrow().getRole().getName())
                .isEqualTo(RoleName.ADMIN);
    }

    @Test
    void adminCannotCreateUsers() throws Exception {
        User admin = createUser("admin@example.com", RoleName.ADMIN, true);

        mockMvc.perform(post("/api/v1/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Nuevo Usuario",
                                  "email": "nuevo@example.com",
                                  "password": "Clave1234",
                                  "role": "USER"
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void rejectsDuplicateEmailWhenCreatingUser() throws Exception {
        User superAdmin = createUser("root@example.com", RoleName.SUPERADMIN, true);
        createUser("ocupado@example.com", RoleName.USER, true);

        mockMvc.perform(post("/api/v1/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, bearer(superAdmin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Correo Ocupado",
                                  "email": "ocupado@example.com",
                                  "password": "Clave1234",
                                  "role": "USER"
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_ALREADY_REGISTERED"));
    }

    private User createUser(String email, RoleName roleName, boolean enabled) {
        Role role = roleRepository.findByName(roleName).orElseThrow();
        User user = new User("Usuario " + roleName, email, passwordEncoder.encode("Clave1234"), role);

        if (!enabled) {
            user.deactivate();
        }

        return userRepository.saveAndFlush(user);
    }

    private String bearer(User user) {
        return "Bearer " + jwtService.issue(user).token();
    }
}
