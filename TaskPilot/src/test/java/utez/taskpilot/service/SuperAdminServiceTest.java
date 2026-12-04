package utez.taskpilot.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;

import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.User;
import utez.taskpilot.repository.RoleRepository;
import utez.taskpilot.repository.UserRepository;

@SpringBootTest
class SuperAdminServiceTest {

    @Autowired
    private SuperAdminService superAdminService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void cleanUsers() {
        userRepository.deleteAll();
    }

    @Test
    void skipsInitializationWhenNothingIsConfigured() {
        assertThat(superAdminService.initialize("", "", "")).isFalse();
        assertThat(userRepository.count()).isZero();
    }

    @Test
    void createsSuperAdminWithEncryptedPassword() {
        boolean created = superAdminService.initialize(
                "Root TaskPilot",
                "ROOT@Example.com",
                "Clave1234"
        );

        assertThat(created).isTrue();

        User user = userRepository.findByEmail("root@example.com").orElseThrow();
        assertThat(user.getRole().getName()).isEqualTo(RoleName.SUPERADMIN);
        assertThat(user.isEnabled()).isTrue();
        assertThat(user.getPasswordHash()).isNotEqualTo("Clave1234");
        assertThat(passwordEncoder.matches("Clave1234", user.getPasswordHash())).isTrue();
    }

    @Test
    void doesNotCreateSecondSuperAdmin() {
        superAdminService.initialize("Root TaskPilot", "root@example.com", "Clave1234");

        boolean created = superAdminService.initialize(
                "Otro Root",
                "otro@example.com",
                "Clave5678"
        );

        assertThat(created).isFalse();
        assertThat(userRepository.count()).isEqualTo(1);
    }

    @Test
    void rejectsPartialConfiguration() {
        assertThatThrownBy(() -> superAdminService.initialize("Root TaskPilot", "", "Clave1234"))
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void rejectsWeakPassword() {
        assertThatThrownBy(() -> superAdminService.initialize(
                "Root TaskPilot",
                "root@example.com",
                "sololetras"
        ))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("contraseña");
    }

    @Test
    void rejectsEmailAlreadyUsed() {
        Role userRole = roleRepository.findByName(RoleName.USER).orElseThrow();
        userRepository.saveAndFlush(new User(
                "Usuario Existente",
                "root@example.com",
                passwordEncoder.encode("Clave1234"),
                userRole
        ));

        assertThatThrownBy(() -> superAdminService.initialize(
                "Root TaskPilot",
                "root@example.com",
                "Clave1234"
        ))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("correo");
    }
}
