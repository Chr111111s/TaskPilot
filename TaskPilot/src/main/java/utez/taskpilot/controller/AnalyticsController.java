package utez.taskpilot.controller;

import java.time.LocalDate;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import utez.taskpilot.dto.DailyReportResponse;
import utez.taskpilot.dto.DashboardResponse;
import utez.taskpilot.dto.MonthlyReportResponse;
import utez.taskpilot.dto.PageResponse;
import utez.taskpilot.dto.TaskResponse;
import utez.taskpilot.dto.WeeklyReportResponse;
import utez.taskpilot.entity.TaskPriority;
import utez.taskpilot.entity.TaskStatus;
import utez.taskpilot.security.JwtService;
import utez.taskpilot.service.AnalyticsService;

@RestController
@RequestMapping("/api/v1")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @RequestParam(required = false) LocalDate date
    ) {
        return analyticsService.dashboard(principal.id(), date);
    }

    @GetMapping("/reports/daily")
    public DailyReportResponse daily(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @RequestParam(required = false) LocalDate date
    ) {
        return analyticsService.daily(principal.id(), date);
    }

    @GetMapping("/reports/weekly")
    public WeeklyReportResponse weekly(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @RequestParam(required = false) LocalDate date
    ) {
        return analyticsService.weekly(principal.id(), date);
    }

    @GetMapping("/reports/monthly")
    public MonthlyReportResponse monthly(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month
    ) {
        return analyticsService.monthly(principal.id(), year, month);
    }

    @GetMapping("/history")
    public PageResponse<TaskResponse> history(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) TaskPriority priority,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return analyticsService.history(
                principal.id(),
                from,
                to,
                categoryId,
                status,
                priority,
                search,
                page,
                size
        );
    }
}
