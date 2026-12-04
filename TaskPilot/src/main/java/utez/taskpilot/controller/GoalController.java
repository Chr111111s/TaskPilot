package utez.taskpilot.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import utez.taskpilot.dto.ChangeGoalStatusRequest;
import utez.taskpilot.dto.GoalRequest;
import utez.taskpilot.dto.GoalResponse;
import utez.taskpilot.entity.GoalPeriod;
import utez.taskpilot.entity.GoalStatus;
import utez.taskpilot.security.JwtService;
import utez.taskpilot.service.GoalService;

@RestController
@RequestMapping("/api/v1/goals")
public class GoalController {

    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GoalResponse create(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @Valid @RequestBody GoalRequest request
    ) {
        return goalService.create(principal.id(), request);
    }

    @GetMapping
    public List<GoalResponse> findAll(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @RequestParam(required = false) GoalPeriod periodType,
            @RequestParam(required = false) GoalStatus status
    ) {
        return goalService.findAll(principal.id(), periodType, status);
    }

    @GetMapping("/{goalId}")
    public GoalResponse findById(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long goalId
    ) {
        return goalService.findById(principal.id(), goalId);
    }

    @PutMapping("/{goalId}")
    public GoalResponse update(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long goalId,
            @Valid @RequestBody GoalRequest request
    ) {
        return goalService.update(principal.id(), goalId, request);
    }

    @PatchMapping("/{goalId}/status")
    public GoalResponse changeStatus(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long goalId,
            @Valid @RequestBody ChangeGoalStatusRequest request
    ) {
        return goalService.changeStatus(principal.id(), goalId, request);
    }

    @PostMapping("/{goalId}/tasks/{taskId}")
    public GoalResponse associateTask(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long goalId,
            @PathVariable Long taskId
    ) {
        return goalService.associateTask(principal.id(), goalId, taskId);
    }

    @DeleteMapping("/{goalId}/tasks/{taskId}")
    public GoalResponse dissociateTask(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long goalId,
            @PathVariable Long taskId
    ) {
        return goalService.dissociateTask(principal.id(), goalId, taskId);
    }

    @DeleteMapping("/{goalId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long goalId
    ) {
        goalService.delete(principal.id(), goalId);
    }
}
