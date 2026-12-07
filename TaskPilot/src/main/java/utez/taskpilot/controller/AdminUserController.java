package utez.taskpilot.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import utez.taskpilot.dto.AdminCreateUserRequest;
import utez.taskpilot.dto.AdminUpdateUserRequest;
import utez.taskpilot.dto.AssignRoleRequest;
import utez.taskpilot.dto.UpdateUserStatusRequest;
import utez.taskpilot.dto.UserResponse;
import utez.taskpilot.security.JwtService;
import utez.taskpilot.service.AdminUserService;

@RestController
@RequestMapping("/api/v1/admin/users")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @GetMapping
    public List<UserResponse> findAll() {
        return adminUserService.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('SUPERADMIN')")
    public UserResponse create(@Valid @RequestBody AdminCreateUserRequest request) {
        return adminUserService.create(request);
    }

    @GetMapping("/{userId}")
    public UserResponse findById(@PathVariable Long userId) {
        return adminUserService.findById(userId);
    }

    @PutMapping("/{userId}")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public UserResponse update(
            @PathVariable Long userId,
            @Valid @RequestBody AdminUpdateUserRequest request
    ) {
        return adminUserService.update(userId, request);
    }

    @PatchMapping("/{userId}/status")
    public UserResponse updateStatus(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        return adminUserService.updateStatus(principal.role(), userId, request.enabled());
    }

    @PatchMapping("/{userId}/role")
    @PreAuthorize("hasRole('SUPERADMIN')")
    public UserResponse assignRole(
            @PathVariable Long userId,
            @Valid @RequestBody AssignRoleRequest request
    ) {
        return adminUserService.assignRole(userId, request.role());
    }
}
