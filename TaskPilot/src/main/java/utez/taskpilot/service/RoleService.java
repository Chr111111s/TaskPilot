package utez.taskpilot.service;

import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import utez.taskpilot.dto.RoleResponse;
import utez.taskpilot.repository.RoleRepository;

@Service
@Transactional(readOnly = true)
public class RoleService {

    private final RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    public List<RoleResponse> findAll() {
        return roleRepository.findAll().stream()
                .sorted(Comparator.comparingInt(role -> role.getName().ordinal()))
                .map(RoleResponse::from)
                .toList();
    }
}
