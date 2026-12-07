package utez.taskpilot.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;

import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.User;

@SpringBootTest
class UserRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @BeforeEach
    void cleanUsers() {
        userRepository.deleteAll();
    }

    @Test
    void savesUserWithRoleAndAuditFields() {
        Role userRole = roleRepository.findByName(RoleName.USER).orElseThrow();

        User saved = userRepository.saveAndFlush(
                new User("Ana Pérez", "ana@example.com", "$2a$10$hash", userRole)
        );

        assertThat(saved.getId()).isNotNull();
        assertThat(saved.isEnabled()).isTrue();
        assertThat(saved.getCreatedAt()).isNotNull();
        assertThat(saved.getUpdatedAt()).isNotNull();

        User found = userRepository.findByEmail("ana@example.com").orElseThrow();
        assertThat(found.getRole().getName()).isEqualTo(RoleName.USER);
        assertThat(userRepository.existsByEmail("ana@example.com")).isTrue();
    }

    @Test
    void rejectsDuplicateEmail() {
        Role userRole = roleRepository.findByName(RoleName.USER).orElseThrow();
        userRepository.saveAndFlush(new User("Ana", "duplicado@example.com", "$2a$10$hash", userRole));

        assertThatThrownBy(() -> userRepository.saveAndFlush(
                new User("Otra Ana", "duplicado@example.com", "$2a$10$otrohash", userRole)
        )).isInstanceOf(DataIntegrityViolationException.class);
    }
}
