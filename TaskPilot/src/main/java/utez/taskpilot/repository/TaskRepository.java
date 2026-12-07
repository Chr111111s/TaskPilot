package utez.taskpilot.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import utez.taskpilot.entity.Task;

public interface TaskRepository extends JpaRepository<Task, Long>, JpaSpecificationExecutor<Task> {

    Optional<Task> findByIdAndUserId(Long id, Long userId);

    List<Task> findAllByUserIdAndDueDateBetweenOrderByDueDateAscIdAsc(
            Long userId,
            LocalDate from,
            LocalDate to
    );
}
