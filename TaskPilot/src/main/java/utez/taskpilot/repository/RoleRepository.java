package utez.taskpilot.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;

public interface RoleRepository extends JpaRepository<Role, Long> {

    Optional<Role> findByName(RoleName name);

    boolean existsByName(RoleName name);
}
