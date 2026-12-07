package utez.taskpilot.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.Task;
import utez.taskpilot.entity.TaskPriority;
import utez.taskpilot.entity.User;
import utez.taskpilot.repository.RoleRepository;
import utez.taskpilot.repository.TaskRepository;
import utez.taskpilot.repository.UserRepository;
import utez.taskpilot.security.JwtService;

@SpringBootTest
@AutoConfigureMockMvc
class CalendarControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private TaskRepository taskRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private RoleRepository roleRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;

    @BeforeEach
    void cleanData() {
        taskRepository.deleteAll();
        userRepository.findAll().forEach(user -> userRepository.deleteById(user.getId()));
    }

    @Test
    void returnsMonthTasksForAuthenticatedOwnerOnly() throws Exception {
        User owner = createUser("calendar@example.com");
        User other = createUser("other-calendar@example.com");

        taskRepository.saveAndFlush(new Task(owner, "Tarea diciembre", "", LocalDate.of(2026, 12, 15), TaskPriority.HIGH));
        taskRepository.saveAndFlush(new Task(owner, "Fuera de mes", "", LocalDate.of(2027, 1, 3), TaskPriority.LOW));
        taskRepository.saveAndFlush(new Task(other, "Ajena", "", LocalDate.of(2026, 12, 15), TaskPriority.MEDIUM));

        mockMvc.perform(get("/api/v1/calendar")
                        .param("month", "2026-12")
                        .header(HttpHeaders.AUTHORIZATION, bearer(owner)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.month").value("2026-12"))
                .andExpect(jsonPath("$.from").value("2026-12-01"))
                .andExpect(jsonPath("$.to").value("2026-12-31"))
                .andExpect(jsonPath("$.taskCount").value(1))
                .andExpect(jsonPath("$.days.length()").value(31))
                .andExpect(jsonPath("$.days[14].date").value("2026-12-15"))
                .andExpect(jsonPath("$.days[14].taskCount").value(1))
                .andExpect(jsonPath("$.days[14].tasks[0].title").value("Tarea diciembre"));
    }

    @Test
    void rejectsCalendarWithoutToken() throws Exception {
        mockMvc.perform(get("/api/v1/calendar").param("month", "2026-12"))
                .andExpect(status().isUnauthorized());
    }

    private User createUser(String email) {
        Role role = roleRepository.findByName(RoleName.USER).orElseThrow();
        return userRepository.saveAndFlush(new User("Usuario calendario", email, passwordEncoder.encode("Clave1234"), role));
    }

    private String bearer(User user) {
        return "Bearer " + jwtService.issue(user).token();
    }
}
