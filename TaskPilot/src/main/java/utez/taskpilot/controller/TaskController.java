package utez.taskpilot.controller;

import java.time.LocalDate;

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
import utez.taskpilot.dto.ChangeTaskStatusRequest;
import utez.taskpilot.dto.CreateTaskRequest;
import utez.taskpilot.dto.PageResponse;
import utez.taskpilot.dto.TaskResponse;
import utez.taskpilot.dto.UpdateTaskRequest;
import utez.taskpilot.entity.TaskPriority;
import utez.taskpilot.entity.TaskStatus;
import utez.taskpilot.security.JwtService;
import utez.taskpilot.service.TaskService;

@RestController
@RequestMapping("/api/v1/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TaskResponse create(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @Valid @RequestBody CreateTaskRequest request
    ) {
        return taskService.create(principal.id(), request);
    }

    @GetMapping
    public PageResponse<TaskResponse> findAll(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) TaskPriority priority,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "dueDate,asc") String sort
    ) {
        return taskService.findAll(
                principal.id(),
                status,
                priority,
                categoryId,
                search,
                from,
                to,
                page,
                size,
                sort
        );
    }

    @GetMapping("/{taskId}")
    public TaskResponse findById(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long taskId
    ) {
        return taskService.findById(principal.id(), taskId);
    }

    @PutMapping("/{taskId}")
    public TaskResponse update(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long taskId,
            @Valid @RequestBody UpdateTaskRequest request
    ) {
        return taskService.update(principal.id(), taskId, request);
    }

    @PatchMapping("/{taskId}/status")
    public TaskResponse changeStatus(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long taskId,
            @Valid @RequestBody ChangeTaskStatusRequest request
    ) {
        return taskService.changeStatus(principal.id(), taskId, request.status());
    }

    @DeleteMapping("/{taskId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long taskId
    ) {
        taskService.delete(principal.id(), taskId);
    }
}
