package utez.taskpilot.service;

import java.time.YearMonth;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import utez.taskpilot.dto.CalendarDayResponse;
import utez.taskpilot.dto.CalendarResponse;
import utez.taskpilot.dto.TaskResponse;
import utez.taskpilot.entity.Task;
import utez.taskpilot.exception.InvalidDateRangeException;
import utez.taskpilot.repository.TaskRepository;

@Service
public class CalendarService {

    private final TaskRepository taskRepository;

    public CalendarService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public CalendarResponse findMonth(Long userId, YearMonth month) {
        if (month == null) {
            month = YearMonth.now();
        }

        LocalDate from = month.atDay(1);
        LocalDate to = month.atEndOfMonth();

        if (to.isBefore(from)) {
            throw new InvalidDateRangeException();
        }

        List<Task> tasks = taskRepository.findAllByUserIdAndDueDateBetweenOrderByDueDateAscIdAsc(
                userId,
                from,
                to
        );

        Map<LocalDate, List<TaskResponse>> grouped = new LinkedHashMap<>();
        for (Task task : tasks) {
            grouped.computeIfAbsent(task.getDueDate(), ignored -> new ArrayList<>())
                    .add(TaskResponse.from(task));
        }

        List<CalendarDayResponse> days = new ArrayList<>();
        for (LocalDate date = from; !date.isAfter(to); date = date.plusDays(1)) {
            List<TaskResponse> dayTasks = grouped.getOrDefault(date, List.of());
            days.add(new CalendarDayResponse(date, dayTasks.size(), dayTasks));
        }

        return new CalendarResponse(month, from, to, tasks.size(), days);
    }
}
