package utez.taskpilot.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import utez.taskpilot.entity.Goal;
import utez.taskpilot.entity.GoalPeriod;
import utez.taskpilot.entity.GoalStatus;
import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.Task;
import utez.taskpilot.entity.TaskPriority;
import utez.taskpilot.entity.User;
import utez.taskpilot.repository.GoalRepository;
import utez.taskpilot.repository.RoleRepository;
import utez.taskpilot.repository.TaskRepository;
import utez.taskpilot.repository.UserRepository;
import utez.taskpilot.security.JwtService;

@SpringBootTest
@AutoConfigureMockMvc
class GoalControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private GoalRepository goalRepository;

    @Autowired
    private TaskRepository taskRepository;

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
        userRepository.deleteAll();
    }

    @Test
    void createsGoal() throws Exception {
        User user = createUser("ana@example.com");

        mockMvc.perform(post("/api/v1/goals")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "  Curso de Spring  ",
                                  "description": "Terminar el modulo 3",
                                  "periodType": "WEEKLY",
                                  "startDate": "2026-12-01",
                                  "endDate": "2026-12-07"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Curso de Spring"))
                .andExpect(jsonPath("$.periodType").value("WEEKLY"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.progress").value(0))
                .andExpect(jsonPath("$.totalTasks").value(0))
                .andExpect(jsonPath("$.completedTasks").value(0));
    }

    @Test
    void rejectsInvertedDates() throws Exception {
        User user = createUser("ana@example.com");

        mockMvc.perform(post("/api/v1/goals")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Fechas invertidas",
                                  "periodType": "MONTHLY",
                                  "startDate": "2026-12-31",
                                  "endDate": "2026-12-01"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_GOAL_DATES"));
    }

    @Test
    void listsOnlyOwnGoalsWithFilters() throws Exception {
        User ana = createUser("ana@example.com");
        User luis = createUser("luis@example.com");
        createGoal(ana, "Diaria", GoalPeriod.DAILY, GoalStatus.ACTIVE);
        createGoal(ana, "Semanal", GoalPeriod.WEEKLY, GoalStatus.ACTIVE);
        createGoal(ana, "Mensual completada", GoalPeriod.MONTHLY, GoalStatus.COMPLETED);
        createGoal(luis, "Ajena", GoalPeriod.DAILY, GoalStatus.ACTIVE);

        mockMvc.perform(get("/api/v1/goals")
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3));

        mockMvc.perform(get("/api/v1/goals")
                        .param("periodType", "WEEKLY")
                        .param("status", "ACTIVE")
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].title").value("Semanal"));
    }

    @Test
    void updatesOwnGoalOnly() throws Exception {
        User ana = createUser("ana@example.com");
        User luis = createUser("luis@example.com");
        Goal goal = createGoal(ana, "Original", GoalPeriod.WEEKLY, GoalStatus.ACTIVE);

        mockMvc.perform(put("/api/v1/goals/" + goal.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Actualizada",
                                  "description": "Nueva descripcion",
                                  "periodType": "MONTHLY",
                                  "startDate": "2026-12-01",
                                  "endDate": "2026-12-31"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Actualizada"))
                .andExpect(jsonPath("$.periodType").value("MONTHLY"));

        mockMvc.perform(put("/api/v1/goals/" + goal.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(luis))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Intento ajeno",
                                  "periodType": "DAILY",
                                  "startDate": "2026-12-01",
                                  "endDate": "2026-12-01"
                                }
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("GOAL_NOT_FOUND"));
    }

    @Test
    void changesGoalStatusAndCompletedAt() throws Exception {
        User user = createUser("ana@example.com");
        Goal goal = createGoal(user, "Estado", GoalPeriod.DAILY, GoalStatus.ACTIVE);

        mockMvc.perform(patch("/api/v1/goals/" + goal.getId() + "/status")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "COMPLETED"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.completedAt").isString());

        mockMvc.perform(patch("/api/v1/goals/" + goal.getId() + "/status")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "PAUSED"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAUSED"))
                .andExpect(jsonPath("$.completedAt").isEmpty());
    }

    @Test
    void recalculatesProgressWhenTaskCompletesAndReopens() throws Exception {
        User user = createUser("ana@example.com");
        Goal goal = createGoal(user, "Progreso", GoalPeriod.WEEKLY, GoalStatus.ACTIVE);
        Task task = createTask(user, "Tarea asociada");

        mockMvc.perform(post("/api/v1/goals/" + goal.getId() + "/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTasks").value(1))
                .andExpect(jsonPath("$.progress").value(0));

        mockMvc.perform(patch("/api/v1/tasks/" + task.getId() + "/status")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "COMPLETED"
                                }
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/goals/" + goal.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.progress").value(100))
                .andExpect(jsonPath("$.completedTasks").value(1));

        mockMvc.perform(patch("/api/v1/tasks/" + task.getId() + "/status")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "IN_PROGRESS"
                                }
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/goals/" + goal.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.progress").value(0));
    }

    @Test
    void cancelledTaskDoesNotCountAsCompleted() throws Exception {
        User user = createUser("ana@example.com");
        Goal goal = createGoal(user, "Cancelada", GoalPeriod.WEEKLY, GoalStatus.ACTIVE);
        Task task = createTask(user, "Tarea cancelada");

        mockMvc.perform(post("/api/v1/goals/" + goal.getId() + "/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/tasks/" + task.getId() + "/status")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "CANCELLED"
                                }
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/goals/" + goal.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.progress").value(0));
    }

    @Test
    void cannotAssociateTaskOrGoalFromAnotherUser() throws Exception {
        User ana = createUser("ana@example.com");
        User luis = createUser("luis@example.com");
        Goal goal = createGoal(ana, "Privada", GoalPeriod.WEEKLY, GoalStatus.ACTIVE);
        Task task = createTask(ana, "Tarea privada");

        mockMvc.perform(post("/api/v1/goals/" + goal.getId() + "/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(luis)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("GOAL_NOT_FOUND"));

        mockMvc.perform(post("/api/v1/goals/" + goal.getId() + "/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana)))
                .andExpect(status().isOk());

        Task foreignTask = createTask(luis, "Tarea de Luis");

        mockMvc.perform(post("/api/v1/goals/" + goal.getId() + "/tasks/" + foreignTask.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("TASK_NOT_FOUND"));
    }

    @Test
    void dissociatesTask() throws Exception {
        User user = createUser("ana@example.com");
        Goal goal = createGoal(user, "Disociar", GoalPeriod.WEEKLY, GoalStatus.ACTIVE);
        Task task = createTask(user, "Tarea");

        mockMvc.perform(post("/api/v1/goals/" + goal.getId() + "/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/v1/goals/" + goal.getId() + "/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTasks").value(0))
                .andExpect(jsonPath("$.progress").value(0));
    }

    @Test
    void deletesOwnGoalOnly() throws Exception {
        User ana = createUser("ana@example.com");
        User luis = createUser("luis@example.com");
        Goal goal = createGoal(ana, "Eliminar", GoalPeriod.DAILY, GoalStatus.ACTIVE);

        mockMvc.perform(delete("/api/v1/goals/" + goal.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(luis)))
                .andExpect(status().isNotFound());

        assertThat(goalRepository.existsById(goal.getId())).isTrue();

        mockMvc.perform(delete("/api/v1/goals/" + goal.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana)))
                .andExpect(status().isNoContent());

        assertThat(goalRepository.existsById(goal.getId())).isFalse();
    }

    @Test
    void rejectsGoalsWithoutToken() throws Exception {
        mockMvc.perform(get("/api/v1/goals"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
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

    private Goal createGoal(User user, String title, GoalPeriod period, GoalStatus status) {
        LocalDate start = LocalDate.of(2026, 12, 1);
        LocalDate end = period == GoalPeriod.DAILY ? start : start.plusDays(6);
        Goal goal = new Goal(user, title, null, period, start, end);
        goal.changeStatus(status);
        return goalRepository.saveAndFlush(goal);
    }

    private Task createTask(User user, String title) {
        return taskRepository.saveAndFlush(
                new Task(user, title, null, LocalDate.now().plusDays(2), TaskPriority.MEDIUM)
        );
    }

    private String bearer(User user) {
        return "Bearer " + jwtService.issue(user).token();
    }
}
