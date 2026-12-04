package utez.taskpilot.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import utez.taskpilot.dto.UpdateProfileRequest;
import utez.taskpilot.dto.UserResponse;
import utez.taskpilot.entity.User;
import utez.taskpilot.exception.UnauthorizedException;
import utez.taskpilot.repository.UserRepository;

@Service
public class ProfileService {

    private final UserRepository userRepository;

    public ProfileService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public UserResponse getProfile(Long userId) {
        return UserResponse.from(findUser(userId));
    }

    @Transactional
    public UserResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findUser(userId);
        user.rename(request.name());
        return UserResponse.from(userRepository.saveAndFlush(user));
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(UnauthorizedException::new);
    }
}
