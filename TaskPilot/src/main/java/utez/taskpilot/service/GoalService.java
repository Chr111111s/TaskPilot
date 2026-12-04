package utez.taskpilot.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.criteria.Predicate;
import utez.taskpilot.dto.ChangeGoalStatusRequest;
import utez.taskpilot.dto.GoalRequest;
import utez.taskpilot.dto.GoalResponse;
import utez.taskpilot.entity.Goal;
import utez.taskpilot.entity.GoalPeriod;
import utez.taskpilot.entity.GoalStatus;
import utez.taskpilot.entity.Task;
import utez.taskpilot.entity.User;
import utez.taskpilot.exception.GoalNotFoundException;
import utez.taskpilot.exception.InvalidGoalDatesException;
import utez.taskpilot.exception.TaskNotFoundException;
import utez.taskpilot.exception.UnauthorizedException;
import utez.taskpilot.repository.GoalRepository;
import utez.taskpilot.repository.TaskRepository;
import utez.taskpilot.repository.UserRepository;

@Service
public class GoalService {

    private final GoalRepository goalRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public GoalService(
            GoalRepository goalRepository,
            TaskRepository taskRepository,
            UserRepository userRepository
    ) {
        this.goalRepository = goalRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public GoalResponse create(Long userId, GoalRequest request) {
        validateDates(request);
        User user = userRepository.findById(userId).orElseThrow(UnauthorizedException::new);

        Goal goal = new Goal(
                user,
                request.title(),
                request.description(),
                request.periodType(),
                request.startDate(),
                request.endDate()
        );

        return GoalResponse.from(goalRepository.saveAndFlush(goal));
    }

    @Transactional(readOnly = true)
    public List<GoalResponse> findAll(Long userId, GoalPeriod periodType, GoalStatus status) {
        Specification<Goal> specification = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(criteriaBuilder.equal(root.get("user").get("id"), userId));

            if (periodType != null) {
                predicates.add(criteriaBuilder.equal(root.get("periodType"), periodType));
            }

            if (status != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), status));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };

        return goalRepository.findAll(
                        specification,
                        Sort.by(Sort.Order.asc("endDate"), Sort.Order.asc("id"))
                )
                .stream()
                .map(GoalResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public GoalResponse findById(Long userId, Long goalId) {
        return GoalResponse.from(findOwnedGoal(userId, goalId));
    }

    @Transactional
    public GoalResponse update(Long userId, Long goalId, GoalRequest request) {
        validateDates(request);
        Goal goal = findOwnedGoal(userId, goalId);
        goal.updateDetails(
                request.title(),
                request.description(),
                request.periodType(),
                request.startDate(),
                request.endDate()
        );

        return GoalResponse.from(goalRepository.saveAndFlush(goal));
    }

    @Transactional
    public GoalResponse changeStatus(Long userId, Long goalId, ChangeGoalStatusRequest request) {
        Goal goal = findOwnedGoal(userId, goalId);
        goal.changeStatus(request.status());

        return GoalResponse.from(goalRepository.saveAndFlush(goal));
    }

    @Transactional
    public GoalResponse associateTask(Long userId, Long goalId, Long taskId) {
        Goal goal = findOwnedGoal(userId, goalId);
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(TaskNotFoundException::new);
        goal.associateTask(task);

        return GoalResponse.from(goalRepository.saveAndFlush(goal));
    }

    @Transactional
    public GoalResponse dissociateTask(Long userId, Long goalId, Long taskId) {
        Goal goal = findOwnedGoal(userId, goalId);
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(TaskNotFoundException::new);
        goal.dissociateTask(task);

        return GoalResponse.from(goalRepository.saveAndFlush(goal));
    }

    @Transactional
    public void delete(Long userId, Long goalId) {
        Goal goal = findOwnedGoal(userId, goalId);
        goalRepository.delete(goal);
    }

    private Goal findOwnedGoal(Long userId, Long goalId) {
        return goalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(GoalNotFoundException::new);
    }

    private void validateDates(GoalRequest request) {
        if (request.startDate().isAfter(request.endDate())) {
            throw new InvalidGoalDatesException();
        }
    }
}
