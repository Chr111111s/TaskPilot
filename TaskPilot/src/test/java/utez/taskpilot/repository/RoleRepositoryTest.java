package utez.taskpilot.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;

import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;

@SpringBootTest
@Transactional
class RoleRepositoryTest {

    @Autowired
    private RoleRepository roleRepository;

    @Test
    void seededRolesAreAvailable() {
        assertThat(roleRepository.count()).isEqualTo(3);

        for (RoleName roleName : RoleName.values()) {
            assertThat(roleRepository.findByName(roleName))
                    .as("role %s should be seeded by Flyway", roleName)
                    .isPresent();
        }
    }

    @Test
    void findByNameReturnsTheExpectedRole() {
        Role role = roleRepository.findByName(RoleName.SUPERADMIN).orElseThrow();

        assertThat(role.getId()).isNotNull();
        assertThat(role.getName()).isEqualTo(RoleName.SUPERADMIN);
    }

    @Test
    void duplicateRoleNameIsRejected() {
        Role duplicate = new Role(RoleName.USER);

        assertThatThrownBy(() -> roleRepository.saveAndFlush(duplicate))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}
