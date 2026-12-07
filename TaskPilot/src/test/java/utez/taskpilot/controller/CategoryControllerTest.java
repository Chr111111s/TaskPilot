package utez.taskpilot.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import utez.taskpilot.entity.Category;
import utez.taskpilot.entity.Role;
import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.Task;
import utez.taskpilot.entity.TaskPriority;
import utez.taskpilot.entity.User;
import utez.taskpilot.repository.CategoryRepository;
import utez.taskpilot.repository.RoleRepository;
import utez.taskpilot.repository.TaskRepository;
import utez.taskpilot.repository.UserRepository;
import utez.taskpilot.security.JwtService;

@SpringBootTest
@AutoConfigureMockMvc
class CategoryControllerTest {

    private static final Set<String> SEEDED_GLOBAL_CATEGORIES = Set.of(
            "Trabajo", "Estudio", "Personal", "Salud",
            "Ejercicio", "Hogar", "Finanzas", "Otros"
    );

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CategoryRepository categoryRepository;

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

        List<Category> removable = categoryRepository.findAll().stream()
                .filter((category) -> !category.isGlobal()
                        || !SEEDED_GLOBAL_CATEGORIES.contains(category.getName()))
                .toList();
        categoryRepository.deleteAll(removable);

        userRepository.deleteAll();
    }

    @Test
    void listsGlobalAndPersonalCategories() throws Exception {
        User user = createUser("ana@example.com", RoleName.USER);
        createCategory(user, "Mi categoria", "#123456");

        mockMvc.perform(get("/api/v1/categories")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.name == 'Trabajo' && @.global == true)]").exists())
                .andExpect(jsonPath("$[?(@.name == 'Mi categoria' && @.global == false)]").exists());
    }

    @Test
    void createsPersonalCategory() throws Exception {
        User user = createUser("ana@example.com", RoleName.USER);

        mockMvc.perform(post("/api/v1/categories")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "  Proyectos  ",
                                  "description": "Trabajo del trimestre",
                                  "color": "#1f6f6b"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Proyectos"))
                .andExpect(jsonPath("$.color").value("#1f6f6b"))
                .andExpect(jsonPath("$.active").value(true))
                .andExpect(jsonPath("$.global").value(false));
    }

    @Test
    void rejectsDuplicatePersonalName() throws Exception {
        User user = createUser("ana@example.com", RoleName.USER);

        createCategory(user, "Duplicada", "#123456");

        mockMvc.perform(post("/api/v1/categories")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "duplicada",
                                  "color": "#654321"
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE_CATEGORY"));
    }

    @Test
    void rejectsInvalidColor() throws Exception {
        User user = createUser("ana@example.com", RoleName.USER);

        mockMvc.perform(post("/api/v1/categories")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Color invalido",
                                  "color": "rojo"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.color").exists());
    }

    @Test
    void updatesOwnCategoryOnly() throws Exception {
        User ana = createUser("ana@example.com", RoleName.USER);
        User luis = createUser("luis@example.com", RoleName.USER);
        Category category = createCategory(ana, "Original", "#123456");

        mockMvc.perform(put("/api/v1/categories/" + category.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Actualizada",
                                  "description": "Nueva",
                                  "color": "#abcdef"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Actualizada"))
                .andExpect(jsonPath("$.color").value("#abcdef"));

        mockMvc.perform(put("/api/v1/categories/" + category.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(luis))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Intento ajeno",
                                  "color": "#111111"
                                }
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CATEGORY_NOT_FOUND"));
    }

    @Test
    void deletesOwnCategoryAndDetachesTasks() throws Exception {
        User ana = createUser("ana@example.com", RoleName.USER);
        User luis = createUser("luis@example.com", RoleName.USER);
        Category category = createCategory(ana, "Temporal", "#123456");
        Task task = taskRepository.saveAndFlush(new Task(ana, "Con categoria", null, null, TaskPriority.MEDIUM));
        task.assignCategory(category);
        taskRepository.saveAndFlush(task);

        mockMvc.perform(delete("/api/v1/categories/" + category.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(luis)))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/categories/" + category.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(ana)))
                .andExpect(status().isNoContent());

        Task reloaded = taskRepository.findById(task.getId()).orElseThrow();
        assertThat(reloaded.getCategory()).isNull();
    }

    @Test
    void userCannotModifyGlobalCategoryFromPersonalEndpoint() throws Exception {
        User user = createUser("ana@example.com", RoleName.USER);
        Category global = categoryRepository.findAllByUserIsNullOrderByNameAsc().getFirst();

        mockMvc.perform(put("/api/v1/categories/" + global.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Cambio global",
                                  "color": "#123456"
                                }
                                """))
                .andExpect(status().isNotFound());
    }

    @Test
    void onlySuperAdminManagesGlobalCategories() throws Exception {
        User admin = createUser("admin@example.com", RoleName.ADMIN);
        User superAdmin = createUser("root@example.com", RoleName.SUPERADMIN);

        mockMvc.perform(post("/api/v1/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION, bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Global Admin",
                                  "color": "#123456"
                                }
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        mockMvc.perform(post("/api/v1/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION, bearer(superAdmin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Global Admin",
                                  "color": "#123456"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.global").value(true));
    }

    @Test
    void superAdminCanDeactivateGlobalCategory() throws Exception {
        User superAdmin = createUser("root@example.com", RoleName.SUPERADMIN);
        Category global = categoryRepository.saveAndFlush(
                new Category(null, "Global Temporal", null, "#123456")
        );

        mockMvc.perform(delete("/api/v1/admin/categories/" + global.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(superAdmin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        mockMvc.perform(get("/api/v1/categories")
                        .header(HttpHeaders.AUTHORIZATION, bearer(superAdmin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + global.getId() + ")]").isEmpty());
    }

    @Test
    void associatesTaskWithCategoryAndFiltersByIt() throws Exception {
        User user = createUser("ana@example.com", RoleName.USER);
        Category category = createCategory(user, "Filtrable", "#123456");

        mockMvc.perform(post("/api/v1/tasks")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Tarea categorizada",
                                  "priority": "HIGH",
                                  "categoryId": %d
                                }
                                """.formatted(category.getId())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.category.id").value(category.getId()))
                .andExpect(jsonPath("$.category.name").value("Filtrable"));

        mockMvc.perform(post("/api/v1/tasks")
                        .header(HttpHeaders.AUTHORIZATION, bearer(user))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Tarea sin categoria",
                                  "priority": "LOW"
                                }
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/tasks")
                        .param("categoryId", String.valueOf(category.getId()))
                        .header(HttpHeaders.AUTHORIZATION, bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Tarea categorizada"));
    }

    @Test
    void rejectsTaskWithForeignCategory() throws Exception {
        User ana = createUser("ana@example.com", RoleName.USER);
        User luis = createUser("luis@example.com", RoleName.USER);
        Category category = createCategory(ana, "Privada", "#123456");

        mockMvc.perform(post("/api/v1/tasks")
                        .header(HttpHeaders.AUTHORIZATION, bearer(luis))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Intento ajeno",
                                  "priority": "MEDIUM",
                                  "categoryId": %d
                                }
                                """.formatted(category.getId())))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CATEGORY_NOT_FOUND"));
    }

    @Test
    void rejectsCategoriesWithoutToken() throws Exception {
        mockMvc.perform(get("/api/v1/categories"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    private User createUser(String email, RoleName roleName) {
        Role role = roleRepository.findByName(roleName).orElseThrow();
        return userRepository.saveAndFlush(new User(
                "Usuario de prueba",
                email,
                passwordEncoder.encode("Clave1234"),
                role
        ));
    }

    private Category createCategory(User user, String name, String color) {
        return categoryRepository.saveAndFlush(new Category(user, name, null, color));
    }

    private String bearer(User user) {
        return "Bearer " + jwtService.issue(user).token();
    }
}
