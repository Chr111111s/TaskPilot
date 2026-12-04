package utez.taskpilot.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import utez.taskpilot.dto.ChangePasswordRequest;
import utez.taskpilot.dto.UpdateProfileRequest;
import utez.taskpilot.dto.UserResponse;
import utez.taskpilot.security.JwtService;
import utez.taskpilot.service.ProfileService;

@RestController
@RequestMapping("/api/v1/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping
    public UserResponse getProfile(@AuthenticationPrincipal JwtService.AuthenticatedUser principal) {
        return profileService.getProfile(principal.id());
    }

    @PutMapping
    public UserResponse updateProfile(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return profileService.updateProfile(principal.id(), request);
    }

    @PutMapping("/password")
    public void changePassword(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        profileService.changePassword(principal.id(), request);
    }
}
