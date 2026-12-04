package utez.taskpilot.service;

import java.util.List;
import java.util.Locale;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import utez.taskpilot.dto.AdminCreateUserRequest;
import utez.taskpilot.dto.AdminUpdateUserRequest;
import utez.taskpilot.dto.UserResponse;
import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.User;
import utez.taskpilot.exception.EmailAlreadyRegisteredException;
import utez.taskpilot.exception.ForbiddenOperationException;
import utez.taskpilot.exception.LastSuperAdminException;
import utez.taskpilot.exception.UserNotFoundException;
import utez.taskpilot.repository.RoleRepository;
import utez.taskpilot.repository.UserRepository;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminUserService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> findAll() {
        return userRepository.findAllByOrderByIdAsc()
                .stream()
                .map(UserResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public UserResponse findById(Long userId) {
        return UserResponse.from(findUser(userId));
    }

    @Transactional
    public UserResponse create(AdminCreateUserRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyRegisteredException();
        }

        Role role = roleRepository.findByName(request.role())
                .orElseThrow(() -> new IllegalStateException("El rol solicitado no está configurado."));

        User user = new User(
                request.name(),
                email,
                passwordEncoder.encode(request.password()),
                role
        );

        try {
            return UserResponse.from(userRepository.saveAndFlush(user));
        } catch (DataIntegrityViolationException exception) {
            throw new EmailAlreadyRegisteredException();
        }
    }

    @Transactional
    public UserResponse update(Long userId, AdminUpdateUserRequest request) {
        User user = findUser(userId);
        String email = request.email().trim().toLowerCase(Locale.ROOT);

        if (!user.getEmail().equals(email) && userRepository.existsByEmailAndIdNot(email, userId)) {
            throw new EmailAlreadyRegisteredException();
        }

        user.rename(request.name());
        user.changeEmail(email);

        try {
            return UserResponse.from(userRepository.saveAndFlush(user));
        } catch (DataIntegrityViolationException exception) {
            throw new EmailAlreadyRegisteredException();
        }
    }

    @Transactional
    public UserResponse updateStatus(RoleName actorRole, Long userId, boolean enabled) {
        User user = findUser(userId);

        if (actorRole != RoleName.SUPERADMIN && user.getRole().getName() == RoleName.SUPERADMIN) {
            throw new ForbiddenOperationException(
                    "Solo un SUPERADMIN puede modificar cuentas de SUPERADMIN."
            );
        }

        if (!enabled && isLastActiveSuperAdmin(user)) {
            throw new LastSuperAdminException();
        }

        if (enabled) {
            user.activate();
        } else {
            user.deactivate();
        }

        return UserResponse.from(userRepository.saveAndFlush(user));
    }

    @Transactional
    public UserResponse assignRole(Long userId, RoleName roleName) {
        User user = findUser(userId);

        if (user.getRole().getName() == RoleName.SUPERADMIN
                && roleName != RoleName.SUPERADMIN
                && isLastActiveSuperAdmin(user)) {
            throw new LastSuperAdminException();
        }

        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new IllegalStateException("El rol solicitado no está configurado."));

        user.changeRole(role);
        return UserResponse.from(userRepository.saveAndFlush(user));
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(UserNotFoundException::new);
    }

    private boolean isLastActiveSuperAdmin(User user) {
        return user.getRole().getName() == RoleName.SUPERADMIN
                && user.isEnabled()
                && userRepository.countByRole_NameAndEnabledTrue(RoleName.SUPERADMIN) <= 1;
    }
}
