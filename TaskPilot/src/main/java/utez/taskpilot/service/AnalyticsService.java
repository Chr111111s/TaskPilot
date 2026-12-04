package utez.taskpilot.service;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.criteria.Predicate;
import utez.taskpilot.dto.CategoryActivity;
import utez.taskpilot.dto.DailyActivity;
import utez.taskpilot.dto.DailyReportResponse;
import utez.taskpilot.dto.DashboardResponse;
import utez.taskpilot.dto.GoalResponse;
import utez.taskpilot.dto.MonthlyReportResponse;
import utez.taskpilot.dto.PageResponse;
import utez.taskpilot.dto.TaskResponse;
import utez.taskpilot.dto.WeeklyReportResponse;
import utez.taskpilot.entity.Category;
import utez.taskpilot.entity.Goal;
import utez.taskpilot.entity.GoalPeriod;
import utez.taskpilot.entity.GoalStatus;
import utez.taskpilot.entity.Task;
import utez.taskpilot.entity.TaskPriority;
import utez.taskpilot.entity.TaskStatus;
import utez.taskpilot.repository.GoalRepository;
import utez.taskpilot.repository.TaskRepository;

@Service
public class AnalyticsService {

    private static final int DASHBOARD_TASK_LIMIT = 6;
    private static final int DASHBOARD_GOAL_LIMIT = 4;

    private final TaskRepository taskRepository;
    private final GoalRepository goalRepository;

    public AnalyticsService(TaskRepository taskRepository, GoalRepository goalRepository) {
        this.taskRepository = taskRepository;
        this.goalRepository = goalRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse dashboard(Long userId, LocalDate today) {
        LocalDate date = today == null ? LocalDate.now() : today;
        List<Task> tasks = loadTasks(userId);

        List<Task> todayTasks = tasks.stream()
                .filter((task) -> date.equals(task.getDueDate()))
                .toList();
        long totalToday = todayTasks.size();
        long completedToday = todayTasks.stream()
                .filter((task) -> task.getStatus() == TaskStatus.COMPLETED)
                .count();
        long pendingToday = todayTasks.stream()
                .filter(AnalyticsService::isPending)
                .count();
        long overdueToday = tasks.stream()
                .filter((task) -> isOverdue(task, date))
                .count();

        List<TaskResponse> priorityTasks = tasks.stream()
                .filter(AnalyticsService::isPending)
                .sorted(priorityComparator())
                .limit(DASHBOARD_TASK_LIMIT)
                .map(TaskResponse::from)
                .toList();

        List<GoalResponse> weeklyGoals = goals(userId, GoalPeriod.WEEKLY, date, date)
                .limit(DASHBOARD_GOAL_LIMIT)
                .map(GoalResponse::from)
                .toList();
        List<GoalResponse> monthlyGoals = goals(userId, GoalPeriod.MONTHLY, date, date)
                .limit(DASHBOARD_GOAL_LIMIT)
                .map(GoalResponse::from)
                .toList();

        long completedTasks = tasks.stream()
                .filter((task) -> task.getStatus() == TaskStatus.COMPLETED)
                .count();
        long pendingTasks = tasks.stream().filter(AnalyticsService::isPending).count();

        return new DashboardResponse(
                date,
                totalToday,
                completedToday,
                pendingToday,
                overdueToday,
                rate(completedToday, totalToday),
                tasks.size(),
                completedTasks,
                pendingTasks,
                overdueToday,
                priorityTasks,
                weeklyGoals,
                monthlyGoals
        );
    }

    @Transactional(readOnly = true)
    public DailyReportResponse daily(Long userId, LocalDate date) {
        LocalDate target = date == null ? LocalDate.now() : date;
        List<Task> tasks = loadTasks(userId);
        List<Task> scheduled = tasks.stream()
                .filter((task) -> target.equals(task.getDueDate()))
                .toList();
        long completed = scheduled.stream()
                .filter((task) -> task.getStatus() == TaskStatus.COMPLETED)
                .count();
        long pending = scheduled.stream().filter(AnalyticsService::isPending).count();
        long overdue = scheduled.stream()
                .filter((task) -> isOverdue(task, LocalDate.now()))
                .count();

        List<GoalResponse> goals = goals(userId, GoalPeriod.DAILY, target, target)
                .map(GoalResponse::from)
                .toList();

        return new DailyReportResponse(
                target,
                scheduled.size(),
                completed,
                pending,
                overdue,
                rate(completed, completed + pending),
                goals
        );
    }

    @Transactional(readOnly = true)
    public WeeklyReportResponse weekly(Long userId, LocalDate date) {
        LocalDate reference = date == null ? LocalDate.now() : date;
        LocalDate start = reference.with(DayOfWeek.MONDAY);
        LocalDate end = start.plusDays(6);
        ZoneId zone = ZoneId.systemDefault();
        LocalDate today = LocalDate.now();
        List<Task> tasks = loadTasks(userId);

        long completed = tasks.stream()
                .filter((task) -> within(task.getCompletedAt(), start, end, zone))
                .count();
        long pending = tasks.stream()
                .filter(AnalyticsService::isPending)
                .filter((task) -> withinDate(task.getDueDate(), start, end))
                .count();
        long overdue = tasks.stream()
                .filter((task) -> isOverdue(task, today))
                .filter((task) -> withinDate(task.getDueDate(), start, end))
                .count();

        List<DailyActivity> days = new ArrayList<>();
        for (LocalDate cursor = start; !cursor.isAfter(end); cursor = cursor.plusDays(1)) {
            LocalDate day = cursor;
            long created = tasks.stream()
                    .filter((task) -> day.equals(toLocalDate(task.getCreatedAt(), zone)))
                    .count();
            long dayCompleted = tasks.stream()
                    .filter((task) -> day.equals(toLocalDate(task.getCompletedAt(), zone)))
                    .count();
            long due = tasks.stream()
                    .filter((task) -> day.equals(task.getDueDate()))
                    .count();
            days.add(new DailyActivity(day, created, dayCompleted, due));
        }

        List<GoalResponse> goals = goals(userId, GoalPeriod.WEEKLY, start, end)
                .map(GoalResponse::from)
                .toList();

        return new WeeklyReportResponse(
                start,
                end,
                completed,
                pending,
                overdue,
                rate(completed, completed + pending),
                days,
                goals
        );
    }

    @Transactional(readOnly = true)
    public MonthlyReportResponse monthly(Long userId, Integer year, Integer month) {
        LocalDate today = LocalDate.now();
        YearMonth period = year == null || month == null
                ? YearMonth.from(today)
                : YearMonth.of(year, month);
        LocalDate start = period.atDay(1);
        LocalDate end = period.atEndOfMonth();
        ZoneId zone = ZoneId.systemDefault();
        List<Task> tasks = loadTasks(userId);

        long created = tasks.stream()
                .filter((task) -> within(toLocalDate(task.getCreatedAt(), zone), start, end))
                .count();
        long completed = tasks.stream()
                .filter((task) -> within(task.getCompletedAt(), start, end, zone))
                .count();
        long pending = tasks.stream()
                .filter(AnalyticsService::isPending)
                .filter((task) -> withinDate(task.getDueDate(), start, end))
                .count();
        long overdue = tasks.stream()
                .filter((task) -> isOverdue(task, today))
                .filter((task) -> withinDate(task.getDueDate(), start, end))
                .count();

        List<DailyActivity> days = new ArrayList<>();
        for (LocalDate cursor = start; !cursor.isAfter(end); cursor = cursor.plusDays(1)) {
            LocalDate day = cursor;
            long dayCreated = tasks.stream()
                    .filter((task) -> day.equals(toLocalDate(task.getCreatedAt(), zone)))
                    .count();
            long dayCompleted = tasks.stream()
                    .filter((task) -> day.equals(toLocalDate(task.getCompletedAt(), zone)))
                    .count();
            long due = tasks.stream()
                    .filter((task) -> day.equals(task.getDueDate()))
                    .count();
            days.add(new DailyActivity(day, dayCreated, dayCompleted, due));
        }

        Map<Long, List<Task>> grouped = tasks.stream()
                .filter((task) -> withinDate(task.getDueDate(), start, end))
                .collect(Collectors.groupingBy(
                        (task) -> task.getCategory() == null ? -1L : task.getCategory().getId(),
                        LinkedHashMap::new,
                        Collectors.toList()
                ));

        List<CategoryActivity> categories = grouped.values().stream()
                .map((group) -> {
                    Category category = group.getFirst().getCategory();
                    long total = group.size();
                    long groupCompleted = group.stream()
                            .filter((task) -> task.getStatus() == TaskStatus.COMPLETED)
                            .count();
                    return new CategoryActivity(
                            category == null ? null : category.getId(),
                            category == null ? "Sin categoría" : category.getName(),
                            category == null ? null : category.getColor(),
                            total,
                            groupCompleted
                    );
                })
                .sorted(Comparator.comparingLong(CategoryActivity::total).reversed())
                .toList();

        List<GoalResponse> goals = goals(userId, GoalPeriod.MONTHLY, start, end)
                .map(GoalResponse::from)
                .toList();

        return new MonthlyReportResponse(
                start,
                end,
                created,
                completed,
                pending,
                overdue,
                rate(completed, completed + pending),
                days,
                categories,
                goals
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<TaskResponse> history(
            Long userId,
            LocalDate from,
            LocalDate to,
            Long categoryId,
            TaskStatus status,
            TaskPriority priority,
            String search,
            int page,
            int size
    ) {
        ZoneId zone = ZoneId.systemDefault();
        Specification<Task> specification = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(criteriaBuilder.equal(root.get("user").get("id"), userId));

            if (status != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), status));
            }

            if (priority != null) {
                predicates.add(criteriaBuilder.equal(root.get("priority"), priority));
            }

            if (categoryId != null) {
                predicates.add(criteriaBuilder.equal(root.get("category").get("id"), categoryId));
            }

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), pattern)
                ));
            }

            if (from != null) {
                Instant startInstant = from.atStartOfDay(zone).toInstant();
                predicates.add(criteriaBuilder.or(
                        criteriaBuilder.greaterThanOrEqualTo(root.get("completedAt"), startInstant),
                        criteriaBuilder.and(
                                criteriaBuilder.isNull(root.get("completedAt")),
                                criteriaBuilder.greaterThanOrEqualTo(root.get("createdAt"), startInstant)
                        )
                ));
            }

            if (to != null) {
                Instant endInstant = to.plusDays(1).atStartOfDay(zone).toInstant();
                predicates.add(criteriaBuilder.or(
                        criteriaBuilder.lessThan(root.get("completedAt"), endInstant),
                        criteriaBuilder.and(
                                criteriaBuilder.isNull(root.get("completedAt")),
                                criteriaBuilder.lessThan(root.get("createdAt"), endInstant)
                        )
                ));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };

        Pageable pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Order.desc("updatedAt"), Sort.Order.desc("id"))
        );
        Page<TaskResponse> result = taskRepository.findAll(specification, pageable)
                .map(TaskResponse::from);

        return PageResponse.from(result);
    }

    private List<Task> loadTasks(Long userId) {
        Specification<Task> specification = (root, query, criteriaBuilder) ->
                criteriaBuilder.equal(root.get("user").get("id"), userId);

        return taskRepository.findAll(
                specification,
                Sort.by(Sort.Order.asc("dueDate"), Sort.Order.asc("id"))
        );
    }

    private java.util.stream.Stream<Goal> goals(
            Long userId,
            GoalPeriod period,
            LocalDate start,
            LocalDate end
    ) {
        Specification<Goal> specification = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(criteriaBuilder.equal(root.get("user").get("id"), userId));
            predicates.add(criteriaBuilder.equal(root.get("periodType"), period));
            predicates.add(criteriaBuilder.equal(root.get("status"), GoalStatus.ACTIVE));
            predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("startDate"), end));
            predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("endDate"), start));

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };

        return goalRepository.findAll(
                        specification,
                        Sort.by(Sort.Order.asc("endDate"), Sort.Order.asc("id"))
                )
                .stream();
    }

    private static boolean isPending(Task task) {
        return task.getStatus() == TaskStatus.PENDING || task.getStatus() == TaskStatus.IN_PROGRESS;
    }

    private static boolean isOverdue(Task task, LocalDate today) {
        return isPending(task)
                && task.getDueDate() != null
                && task.getDueDate().isBefore(today);
    }

    private static Comparator<Task> priorityComparator() {
        return Comparator
                .comparingInt((Task task) -> priorityWeight(task.getPriority()))
                .reversed()
                .thenComparing(
                        Task::getDueDate,
                        Comparator.nullsLast(Comparator.naturalOrder())
                )
                .thenComparing(Task::getId);
    }

    private static int priorityWeight(TaskPriority priority) {
        return switch (priority) {
            case HIGH -> 3;
            case MEDIUM -> 2;
            case LOW -> 1;
        };
    }

    private static int rate(long numerator, long denominator) {
        if (denominator <= 0) {
            return 0;
        }

        return (int) Math.min(100, Math.round((numerator * 100.0) / denominator));
    }

    private static boolean withinDate(LocalDate date, LocalDate start, LocalDate end) {
        return date != null && !date.isBefore(start) && !date.isAfter(end);
    }

    private static boolean within(Instant instant, LocalDate start, LocalDate end, ZoneId zone) {
        return instant != null && within(toLocalDate(instant, zone), start, end);
    }

    private static boolean within(LocalDate date, LocalDate start, LocalDate end) {
        return date != null && !date.isBefore(start) && !date.isAfter(end);
    }

    private static LocalDate toLocalDate(Instant instant, ZoneId zone) {
        return instant == null ? null : instant.atZone(zone).toLocalDate();
    }
}
