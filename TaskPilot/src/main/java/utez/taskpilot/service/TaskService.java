package utez.taskpilot.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import jakarta.persistence.criteria.Predicate;
import utez.taskpilot.dto.CreateTaskRequest;
import utez.taskpilot.dto.PageResponse;
import utez.taskpilot.dto.TaskResponse;
import utez.taskpilot.dto.UpdateTaskRequest;
import utez.taskpilot.entity.Category;
import utez.taskpilot.entity.Task;
import utez.taskpilot.entity.TaskPriority;
import utez.taskpilot.entity.TaskStatus;
import utez.taskpilot.entity.User;
import utez.taskpilot.exception.CategoryNotFoundException;
import utez.taskpilot.exception.InvalidDateRangeException;
import utez.taskpilot.exception.TaskNotFoundException;
import utez.taskpilot.exception.UnauthorizedException;
import utez.taskpilot.repository.CategoryRepository;
import utez.taskpilot.repository.TaskRepository;
import utez.taskpilot.repository.UserRepository;

@Service
public class TaskService {

    private static final int MAX_PAGE_SIZE = 100;
    private static final Set<String> SORTABLE_FIELDS = Set.of(
            "dueDate", "priority", "status", "title", "createdAt", "updatedAt"
    );

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    public TaskService(
            TaskRepository taskRepository,
            UserRepository userRepository,
            CategoryRepository categoryRepository
    ) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional
    public TaskResponse create(Long userId, CreateTaskRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(UnauthorizedException::new);

        Task task = new Task(
                user,
                request.title(),
                request.description(),
                request.dueDate(),
                request.priority() == null ? TaskPriority.MEDIUM : request.priority()
        );
        task.assignCategory(resolveCategory(userId, request.categoryId()));

        return TaskResponse.from(taskRepository.saveAndFlush(task));
    }

    @Transactional(readOnly = true)
    public PageResponse<TaskResponse> findAll(
            Long userId,
            TaskStatus status,
            TaskPriority priority,
            Long categoryId,
            String search,
            LocalDate from,
            LocalDate to,
            int page,
            int size,
            String sort
    ) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new InvalidDateRangeException();
        }

        Specification<Task> specification = buildSpecification(
                userId, status, priority, categoryId, search, from, to
        );
        PageRequest pageRequest = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), MAX_PAGE_SIZE),
                resolveSort(sort)
        );

        Page<Task> tasks = taskRepository.findAll(specification, pageRequest);
        return PageResponse.from(tasks.map(TaskResponse::from));
    }

    @Transactional(readOnly = true)
    public TaskResponse findById(Long userId, Long taskId) {
        return TaskResponse.from(findOwnedTask(userId, taskId));
    }

    @Transactional
    public TaskResponse update(Long userId, Long taskId, UpdateTaskRequest request) {
        Task task = findOwnedTask(userId, taskId);
        task.updateDetails(
                request.title(),
                request.description(),
                request.dueDate(),
                request.priority()
        );
        task.assignCategory(resolveCategory(userId, request.categoryId()));

        return TaskResponse.from(taskRepository.saveAndFlush(task));
    }

    @Transactional
    public TaskResponse changeStatus(Long userId, Long taskId, TaskStatus status) {
        Task task = findOwnedTask(userId, taskId);
        task.changeStatus(status);

        return TaskResponse.from(taskRepository.saveAndFlush(task));
    }

    @Transactional
    public void delete(Long userId, Long taskId) {
        Task task = findOwnedTask(userId, taskId);
        taskRepository.delete(task);
    }

    private Task findOwnedTask(Long userId, Long taskId) {
        return taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(TaskNotFoundException::new);
    }

    private Category resolveCategory(Long userId, Long categoryId) {
        if (categoryId == null) {
            return null;
        }

        return categoryRepository.findAvailableById(userId, categoryId)
                .orElseThrow(CategoryNotFoundException::new);
    }

    private Specification<Task> buildSpecification(
            Long userId,
            TaskStatus status,
            TaskPriority priority,
            Long categoryId,
            String search,
            LocalDate from,
            LocalDate to
    ) {
        return (root, query, criteriaBuilder) -> {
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

            if (StringUtils.hasText(search)) {
                String term = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), term));
            }

            if (from != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("dueDate"), from));
            }

            if (to != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("dueDate"), to));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }

    private Sort resolveSort(String sort) {
        if (!StringUtils.hasText(sort)) {
            return Sort.by(
                    Sort.Order.asc("dueDate").nullsLast(),
                    Sort.Order.desc("createdAt")
            );
        }

        String[] parts = sort.split(",", 2);
        String field = SORTABLE_FIELDS.contains(parts[0]) ? parts[0] : "createdAt";
        Sort.Direction direction = parts.length > 1 && parts[1].equalsIgnoreCase("desc")
                ? Sort.Direction.DESC
                : Sort.Direction.ASC;

        return Sort.by(new Sort.Order(direction, field).nullsLast());
    }
}
