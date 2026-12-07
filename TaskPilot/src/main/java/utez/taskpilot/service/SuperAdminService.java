package utez.taskpilot.service;

import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.User;
import utez.taskpilot.repository.RoleRepository;
import utez.taskpilot.repository.UserRepository;

@Service
public class SuperAdminService {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public SuperAdminService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public boolean initialize(String name, String email, String password) {
        boolean anyConfigured = !isBlank(name) || !isBlank(email) || !isBlank(password);

        if (!anyConfigured) {
            return false;
        }

        if (isBlank(name) || isBlank(email) || isBlank(password)) {
            throw new IllegalStateException(
                    "SUPERADMIN_NAME, SUPERADMIN_EMAIL y SUPERADMIN_PASSWORD deben configurarse juntos."
            );
        }

        if (userRepository.countByRole_NameAndEnabledTrue(RoleName.SUPERADMIN) > 0) {
            return false;
        }

        String normalizedName = name.trim();
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        validateName(normalizedName);
        validateEmail(normalizedEmail);
        validatePassword(password);

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalStateException(
                    "El correo configurado para el SUPERADMIN ya pertenece a otra cuenta."
            );
        }

        Role superAdminRole = roleRepository.findByName(RoleName.SUPERADMIN)
                .orElseThrow(() -> new IllegalStateException("El rol SUPERADMIN no está configurado."));

        User user = new User(
                normalizedName,
                normalizedEmail,
                passwordEncoder.encode(password),
                superAdminRole
        );

        userRepository.saveAndFlush(user);
        return true;
    }

    private void validateName(String name) {
        if (name.length() < 2 || name.length() > 100) {
            throw new IllegalStateException("El nombre del SUPERADMIN debe tener entre 2 y 100 caracteres.");
        }
    }

    private void validateEmail(String email) {
        if (email.length() > 150 || !EMAIL_PATTERN.matcher(email).matches()) {
            throw new IllegalStateException("El correo del SUPERADMIN no es válido.");
        }
    }

    private void validatePassword(String password) {
        if (password.length() < 8 || password.length() > 72
                || !password.chars().anyMatch(Character::isLetter)
                || !password.chars().anyMatch(Character::isDigit)) {
            throw new IllegalStateException(
                    "La contraseña del SUPERADMIN debe tener entre 8 y 72 caracteres, con al menos una letra y un número."
            );
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
