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

import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.Task;
import utez.taskpilot.entity.TaskPriority;
import utez.taskpilot.entity.TaskStatus;
import utez.taskpilot.entity.User;
import utez.taskpilot.repository.RoleRepository;
import utez.taskpilot.repository.TaskRepository;
import utez.taskpilot.repository.UserRepository;
import utez.taskpilot.security.JwtService;

@SpringBootTest
@AutoConfigureMockMvc
class TaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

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
        taskRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void createsTaskForAuthenticatedUser() throws Exception {
        User user = createUser("ana@example.com");

        mockMvc.perform(post("/api/v1/tasks")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "  Preparar entrega  ",
                                  "description": "Revisar el reporte semanal",
                                  "dueDate": "2026-12-10",
                                  "priority": "HIGH"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("Preparar entrega"))
                .andExpect(jsonPath("$.description").value("Revisar el reporte semanal"))
                .andExpect(jsonPath("$.dueDate").value("2026-12-10"))
                .andExpect(jsonPath("$.priority").value("HIGH"))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.completedAt").isEmpty())
                .andExpect(jsonPath("$.createdAt").isString());

        Task task = taskRepository.findAll().getFirst();
        assertThat(task.getUser().getId()).isEqualTo(user.getId());
        assertThat(task.getStatus()).isEqualTo(TaskStatus.PENDING);
    }

    @Test
    void defaultsPriorityToMedium() throws Exception {
        User user = createUser("ana@example.com");

        mockMvc.perform(post("/api/v1/tasks")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Tarea sin prioridad"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.priority").value("MEDIUM"))
                .andExpect(jsonPath("$.dueDate").isEmpty());
    }

    @Test
    void rejectsInvalidTaskData() throws Exception {
        User user = createUser("ana@example.com");

        mockMvc.perform(post("/api/v1/tasks")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "A",
                                  "description": "%s"
                                }
                                """.formatted("x".repeat(2001))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.title").exists())
                .andExpect(jsonPath("$.fieldErrors.description").exists());
    }

    @Test
    void listsOnlyTasksOwnedByAuthenticatedUser() throws Exception {
        User ana = createUser("ana@example.com");
        User luis = createUser("luis@example.com");
        createTask(ana, "Tarea de Ana", TaskPriority.HIGH, TaskStatus.PENDING, LocalDate.now().plusDays(2));
        createTask(ana, "Otra de Ana", TaskPriority.LOW, TaskStatus.COMPLETED, LocalDate.now().plusDays(4));
        createTask(luis, "Tarea de Luis", TaskPriority.MEDIUM, TaskStatus.PENDING, LocalDate.now().plusDays(1));

        mockMvc.perform(get("/api/v1/tasks")
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content.length()").value(2))
                .andExpect(jsonPath("$.content[0].title").value("Tarea de Ana"))
                .andExpect(jsonPath("$.content[1].title").value("Otra de Ana"));
    }

    @Test
    void filtersTasksByStatusPrioritySearchAndDateRange() throws Exception {
        User user = createUser("ana@example.com");
        LocalDate today = LocalDate.now();
        createTask(user, "Informe mensual", TaskPriority.HIGH, TaskStatus.PENDING, today.plusDays(3));
        createTask(user, "Informe semanal", TaskPriority.LOW, TaskStatus.PENDING, today.plusDays(5));
        createTask(user, "Llamada cliente", TaskPriority.HIGH, TaskStatus.COMPLETED, today.plusDays(1));

        mockMvc.perform(get("/api/v1/tasks")
                        .param("status", "PENDING")
                        .param("priority", "HIGH")
                        .param("search", "informe")
                        .param("from", today.toString())
                        .param("to", today.plusDays(4).toString())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Informe mensual"));
    }

    @Test
    void paginatesTasks() throws Exception {
        User user = createUser("ana@example.com");

        for (int index = 1; index <= 5; index++) {
            createTask(
                    user,
                    "Tarea " + index,
                    TaskPriority.MEDIUM,
                    TaskStatus.PENDING,
                    LocalDate.now().plusDays(index)
            );
        }

        mockMvc.perform(get("/api/v1/tasks")
                        .param("page", "1")
                        .param("size", "2")
                        .param("sort", "dueDate,asc")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.size").value(2))
                .andExpect(jsonPath("$.totalElements").value(5))
                .andExpect(jsonPath("$.totalPages").value(3))
                .andExpect(jsonPath("$.content.length()").value(2));
    }

    @Test
    void returnsTaskDetailOnlyForOwner() throws Exception {
        User ana = createUser("ana@example.com");
        User luis = createUser("luis@example.com");
        Task task = createTask(ana, "Privada", TaskPriority.HIGH, TaskStatus.PENDING, null);

        mockMvc.perform(get("/api/v1/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Privada"));

        mockMvc.perform(get("/api/v1/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(luis)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("TASK_NOT_FOUND"));
    }

    @Test
    void updatesOwnTask() throws Exception {
        User user = createUser("ana@example.com");
        Task task = createTask(user, "Original", TaskPriority.LOW, TaskStatus.PENDING, null);

        mockMvc.perform(put("/api/v1/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Actualizada",
                                  "description": "Nueva descripción",
                                  "dueDate": "2026-12-20",
                                  "priority": "HIGH"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Actualizada"))
                .andExpect(jsonPath("$.description").value("Nueva descripción"))
                .andExpect(jsonPath("$.priority").value("HIGH"))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void cannotUpdateTaskFromAnotherUser() throws Exception {
        User ana = createUser("ana@example.com");
        User luis = createUser("luis@example.com");
        Task task = createTask(ana, "Privada", TaskPriority.HIGH, TaskStatus.PENDING, null);

        mockMvc.perform(put("/api/v1/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(luis))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Intento ajeno",
                                  "priority": "LOW"
                                }
                                """))
                .andExpect(status().isNotFound());
    }

    @Test
    void completesAndReopensTask() throws Exception {
        User user = createUser("ana@example.com");
        Task task = createTask(user, "Ciclo", TaskPriority.MEDIUM, TaskStatus.PENDING, null);

        mockMvc.perform(patch("/api/v1/tasks/" + task.getId() + "/status")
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

        mockMvc.perform(patch("/api/v1/tasks/" + task.getId() + "/status")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "IN_PROGRESS"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.completedAt").isEmpty());
    }

    @Test
    void cannotChangeStatusOfTaskFromAnotherUser() throws Exception {
        User ana = createUser("ana@example.com");
        User luis = createUser("luis@example.com");
        Task task = createTask(ana, "Privada", TaskPriority.HIGH, TaskStatus.PENDING, null);

        mockMvc.perform(patch("/api/v1/tasks/" + task.getId() + "/status")
                        .header(HttpHeaders.AUTHORIZATION, bearer(luis))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "CANCELLED"
                                }
                                """))
                .andExpect(status().isNotFound());
    }

    @Test
    void deletesOwnTaskOnly() throws Exception {
        User ana = createUser("ana@example.com");
        User luis = createUser("luis@example.com");
        Task task = createTask(ana, "Eliminar", TaskPriority.LOW, TaskStatus.PENDING, null);

        mockMvc.perform(delete("/api/v1/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(luis)))
                .andExpect(status().isNotFound());

        assertThat(taskRepository.existsById(task.getId())).isTrue();

        mockMvc.perform(delete("/api/v1/tasks/" + task.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana)))
                .andExpect(status().isNoContent());

        assertThat(taskRepository.existsById(task.getId())).isFalse();
    }

    @Test
    void rejectsInvalidDateRange() throws Exception {
        User user = createUser("ana@example.com");

        mockMvc.perform(get("/api/v1/tasks")
                        .param("from", "2026-12-20")
                        .param("to", "2026-12-10")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_DATE_RANGE"));
    }

    @Test
    void rejectsInvalidEnumParameter() throws Exception {
        User user = createUser("ana@example.com");

        mockMvc.perform(get("/api/v1/tasks")
                        .param("status", "NO_EXISTE")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }

    @Test
    void rejectsTasksWithoutToken() throws Exception {
        mockMvc.perform(get("/api/v1/tasks"))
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

    private Task createTask(
            User user,
            String title,
            TaskPriority priority,
            TaskStatus status,
            LocalDate dueDate
    ) {
        Task task = new Task(user, title, null, dueDate, priority);
        task.changeStatus(status);
        return taskRepository.saveAndFlush(task);
    }

    private String bearer(User user) {
        return "Bearer " + jwtService.issue(user).token();
    }
}
