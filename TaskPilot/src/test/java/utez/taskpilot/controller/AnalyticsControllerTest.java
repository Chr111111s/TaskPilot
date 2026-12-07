package utez.taskpilot.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import utez.taskpilot.entity.Category;
import utez.taskpilot.entity.Goal;
import utez.taskpilot.entity.GoalPeriod;
import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.Task;
import utez.taskpilot.entity.TaskPriority;
import utez.taskpilot.entity.TaskStatus;
import utez.taskpilot.entity.User;
import utez.taskpilot.repository.CategoryRepository;
import utez.taskpilot.repository.GoalRepository;
import utez.taskpilot.repository.RoleRepository;
import utez.taskpilot.repository.TaskRepository;
import utez.taskpilot.repository.UserRepository;
import utez.taskpilot.security.JwtService;

@SpringBootTest
@AutoConfigureMockMvc
class AnalyticsControllerTest {

    private static final Set<String> SEEDED_GLOBAL_CATEGORIES = Set.of(
            "Trabajo", "Estudio", "Personal", "Salud",
            "Ejercicio", "Hogar", "Finanzas", "Otros"
    );

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private GoalRepository goalRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @BeforeEach
    void cleanData() {
        goalRepository.deleteAll();
        taskRepository.deleteAll();

        List<Category> removable = categoryRepository.findAll().stream()
                .filter((category) -> !category.isGlobal()
                        || !SEEDED_GLOBAL_CATEGORIES.contains(category.getName()))
                .toList();
        categoryRepository.deleteAll(removable);

        userRepository.deleteAll();
    }

    @Test
    void dashboardSummarizesTodayAndPriorities() throws Exception {
        User user = createUser("ana@example.com");
        LocalDate today = LocalDate.now();

        createTask(user, "Completada hoy", today, TaskStatus.COMPLETED, TaskPriority.LOW, null);
        createTask(user, "Pendiente alta", today, TaskStatus.PENDING, TaskPriority.HIGH, null);
        createTask(user, "Pendiente media", today, TaskStatus.IN_PROGRESS, TaskPriority.MEDIUM, null);
        createTask(user, "Vencida", today.minusDays(2), TaskStatus.PENDING, TaskPriority.MEDIUM, null);
        createGoal(user, "Meta semanal", GoalPeriod.WEEKLY, today);
        createGoal(user, "Meta mensual", GoalPeriod.MONTHLY, today);

        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", today.toString())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalToday").value(3))
                .andExpect(jsonPath("$.completedToday").value(1))
                .andExpect(jsonPath("$.pendingToday").value(2))
                .andExpect(jsonPath("$.overdueToday").value(1))
                .andExpect(jsonPath("$.dailyCompletionRate").value(33))
                .andExpect(jsonPath("$.totalTasks").value(4))
                .andExpect(jsonPath("$.priorityTasks[0].title").value("Pendiente alta"))
                .andExpect(jsonPath("$.weeklyGoals[0].title").value("Meta semanal"))
                .andExpect(jsonPath("$.monthlyGoals[0].title").value("Meta mensual"));
    }

    @Test
    void dailyReportReturnsCountsAndGoals() throws Exception {
        User user = createUser("ana@example.com");
        LocalDate today = LocalDate.now();

        createTask(user, "Hecha", today, TaskStatus.COMPLETED, TaskPriority.MEDIUM, null);
        createTask(user, "Pendiente", today, TaskStatus.PENDING, TaskPriority.HIGH, null);
        createTask(user, "Vencida", today.minusDays(1), TaskStatus.PENDING, TaskPriority.LOW, null);
        createGoal(user, "Meta diaria", GoalPeriod.DAILY, today);

        mockMvc.perform(get("/api/v1/reports/daily")
                        .param("date", today.toString())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.date").value(today.toString()))
                .andExpect(jsonPath("$.scheduled").value(2))
                .andExpect(jsonPath("$.completed").value(1))
                .andExpect(jsonPath("$.pending").value(1))
                .andExpect(jsonPath("$.completionRate").value(50))
                .andExpect(jsonPath("$.goals[0].title").value("Meta diaria"));
    }

    @Test
    void weeklyReportStartsOnMondayAndGroupsDays() throws Exception {
        User user = createUser("ana@example.com");
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.with(DayOfWeek.MONDAY);

        createTask(user, "Completada", today, TaskStatus.COMPLETED, TaskPriority.MEDIUM, null);
        createTask(user, "Pendiente", today, TaskStatus.PENDING, TaskPriority.HIGH, null);
        createTask(user, "Vencida", today.minusDays(1), TaskStatus.PENDING, TaskPriority.LOW, null);

        boolean startsOnMonday = today.getDayOfWeek() == DayOfWeek.MONDAY;
        long expectedOverdue = startsOnMonday ? 0 : 1;
        long expectedPending = startsOnMonday ? 1 : 2;
        int expectedRate = startsOnMonday ? 50 : 33;

        mockMvc.perform(get("/api/v1/reports/weekly")
                        .param("date", today.toString())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.startDate").value(weekStart.toString()))
                .andExpect(jsonPath("$.endDate").value(weekStart.plusDays(6).toString()))
                .andExpect(jsonPath("$.completed").value(1))
                .andExpect(jsonPath("$.pending").value(expectedPending))
                .andExpect(jsonPath("$.overdue").value(expectedOverdue))
                .andExpect(jsonPath("$.completionRate").value(expectedRate))
                .andExpect(jsonPath("$.days.length()").value(7))
                .andExpect(jsonPath("$.days[0].date").value(weekStart.toString()));
    }

    @Test
    void monthlyReportGroupsCategories() throws Exception {
        User user = createUser("ana@example.com");
        LocalDate today = LocalDate.now();
        Category category = createCategory(user, "Proyectos");

        createTask(user, "Con categoria", today, TaskStatus.COMPLETED, TaskPriority.HIGH, category);
        createTask(user, "Sin categoria", today, TaskStatus.PENDING, TaskPriority.LOW, null);

        mockMvc.perform(get("/api/v1/reports/monthly")
                        .param("year", String.valueOf(today.getYear()))
                        .param("month", String.valueOf(today.getMonthValue()))
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.startDate").value(today.withDayOfMonth(1).toString()))
                .andExpect(jsonPath("$.endDate").value(today.withDayOfMonth(today.lengthOfMonth()).toString()))
                .andExpect(jsonPath("$.completed").value(1))
                .andExpect(jsonPath("$.pending").value(1))
                .andExpect(jsonPath("$.categories[?(@.name == 'Proyectos' && @.total == 1 && @.completed == 1)]").exists())
                .andExpect(jsonPath("$.categories[?(@.name == 'Sin categoría' && @.total == 1)]").exists());
    }

    @Test
    void historyFiltersByStatusCategoryAndRange() throws Exception {
        User user = createUser("ana@example.com");
        LocalDate today = LocalDate.now();
        Category category = createCategory(user, "Historial");

        createTask(user, "Completada historial", today, TaskStatus.COMPLETED, TaskPriority.HIGH, category);
        createTask(user, "Pendiente otra", today, TaskStatus.PENDING, TaskPriority.LOW, category);
        createTask(user, "Completada sin categoria", today, TaskStatus.COMPLETED, TaskPriority.MEDIUM, null);

        mockMvc.perform(get("/api/v1/history")
                        .param("status", "COMPLETED")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2));

        mockMvc.perform(get("/api/v1/history")
                        .param("status", "COMPLETED")
                        .param("categoryId", String.valueOf(category.getId()))
                        .param("from", today.toString())
                        .param("to", today.toString())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Completada historial"));
    }

    @Test
    void analyticsOnlyIncludeAuthenticatedUserData() throws Exception {
        User ana = createUser("ana@example.com");
        User luis = createUser("luis@example.com");
        LocalDate today = LocalDate.now();

        createTask(ana, "De Ana", today, TaskStatus.PENDING, TaskPriority.HIGH, null);
        createTask(luis, "De Luis", today, TaskStatus.PENDING, TaskPriority.HIGH, null);
        createGoal(luis, "Meta de Luis", GoalPeriod.WEEKLY, today);

        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", today.toString())
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTasks").value(1))
                .andExpect(jsonPath("$.weeklyGoals.length()").value(0))
                .andExpect(jsonPath("$.priorityTasks[0].title").value("De Ana"));
    }

    @Test
    void rejectsAnalyticsWithoutToken() throws Exception {
        mockMvc.perform(get("/api/v1/dashboard"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/reports/daily"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/history"))
                .andExpect(status().isUnauthorized());
    }

    private User createUser(String email) {
        Role role = roleRepository.findByName(RoleName.USER).orElseThrow();
        return userRepository.saveAndFlush(new User(
                "Usuario de prueba",
                email,
                passwordEncoder.encode("Clave1234"),
                role
        ));
    }

    private Category createCategory(User user, String name) {
        return categoryRepository.saveAndFlush(new Category(user, name, null, "#123456"));
    }

    private Task createTask(
            User user,
            String title,
            LocalDate dueDate,
            TaskStatus status,
            TaskPriority priority,
            Category category
    ) {
        Task task = new Task(user, title, null, dueDate, priority);
        task.assignCategory(category);
        task.changeStatus(status);
        return taskRepository.saveAndFlush(task);
    }

    private Goal createGoal(User user, String title, GoalPeriod period, LocalDate reference) {
        LocalDate start = period == GoalPeriod.MONTHLY ? reference.withDayOfMonth(1) : reference;
        LocalDate end = switch (period) {
            case DAILY -> start;
            case WEEKLY -> start.with(DayOfWeek.MONDAY).plusDays(6);
            case MONTHLY -> start.withDayOfMonth(start.lengthOfMonth());
        };
        Goal goal = new Goal(user, title, null, period, start, end);
        return goalRepository.saveAndFlush(goal);
    }

    private String bearer(User user) {
        return "Bearer " + jwtService.issue(user).token();
    }
}
