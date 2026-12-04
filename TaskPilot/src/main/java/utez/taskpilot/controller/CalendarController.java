package utez.taskpilot.controller;

import java.time.YearMonth;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import utez.taskpilot.dto.CalendarResponse;
import utez.taskpilot.security.JwtService;
import utez.taskpilot.service.CalendarService;

@RestController
@RequestMapping("/api/v1/calendar")
public class CalendarController {

    private final CalendarService calendarService;

    public CalendarController(CalendarService calendarService) {
        this.calendarService = calendarService;
    }

    @GetMapping
    public CalendarResponse findMonth(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @RequestParam(required = false) YearMonth month
    ) {
        return calendarService.findMonth(principal.id(), month);
    }
}
