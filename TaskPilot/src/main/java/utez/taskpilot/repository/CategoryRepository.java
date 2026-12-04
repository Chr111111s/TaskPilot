package utez.taskpilot.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import utez.taskpilot.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    @Query("""
            select c from Category c
            where c.active = true
              and (c.user is null or c.user.id = :userId)
            order by c.name asc
            """)
    List<Category> findAvailable(@Param("userId") Long userId);

    @Query("""
            select c from Category c
            where c.user.id = :userId
            order by c.name asc
            """)
    List<Category> findPersonal(@Param("userId") Long userId);

    @Query("""
            select c from Category c
            where (c.user.id = :userId or c.user is null)
              and c.id = :id
              and c.active = true
            """)
    Optional<Category> findAvailableById(@Param("userId") Long userId, @Param("id") Long id);

    Optional<Category> findByIdAndUserId(Long id, Long userId);

    List<Category> findAllByUserIsNullOrderByNameAsc();

    boolean existsByUserIdAndNameIgnoreCase(Long userId, String name);

    boolean existsByUserIdAndNameIgnoreCaseAndIdNot(Long userId, String name, Long id);

    boolean existsByUserIdIsNullAndNameIgnoreCase(String name);

    boolean existsByUserIdIsNullAndNameIgnoreCaseAndIdNot(String name, Long id);
}
