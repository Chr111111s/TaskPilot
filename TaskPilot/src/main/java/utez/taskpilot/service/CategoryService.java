package utez.taskpilot.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import utez.taskpilot.dto.CategoryRequest;
import utez.taskpilot.dto.CategoryResponse;
import utez.taskpilot.entity.Category;
import utez.taskpilot.entity.User;
import utez.taskpilot.exception.CategoryNotFoundException;
import utez.taskpilot.exception.DuplicateCategoryException;
import utez.taskpilot.exception.ForbiddenOperationException;
import utez.taskpilot.exception.UnauthorizedException;
import utez.taskpilot.repository.CategoryRepository;
import utez.taskpilot.repository.UserRepository;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public CategoryService(CategoryRepository categoryRepository, UserRepository userRepository) {
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> findAvailable(Long userId, boolean includeInactive) {
        List<Category> categories = includeInactive
                ? categoryRepository.findPersonal(userId)
                : categoryRepository.findAvailable(userId);

        if (!includeInactive) {
            return categories.stream().map(CategoryResponse::from).toList();
        }

        List<CategoryResponse> globals = categoryRepository.findAllByUserIsNullOrderByNameAsc()
                .stream()
                .filter(Category::isActive)
                .map(CategoryResponse::from)
                .toList();

        List<CategoryResponse> combined = new java.util.ArrayList<>(globals);
        combined.addAll(categories.stream().map(CategoryResponse::from).toList());
        combined.sort((left, right) -> left.name().compareToIgnoreCase(right.name()));
        return combined;
    }

    @Transactional
    public CategoryResponse createPersonal(Long userId, CategoryRequest request) {
        User user = userRepository.findById(userId).orElseThrow(UnauthorizedException::new);

        if (categoryRepository.existsByUserIdAndNameIgnoreCase(userId, request.name())) {
            throw new DuplicateCategoryException();
        }

        Category category = new Category(user, request.name(), request.description(), request.color());
        return CategoryResponse.from(categoryRepository.saveAndFlush(category));
    }

    @Transactional
    public CategoryResponse updatePersonal(Long userId, Long categoryId, CategoryRequest request) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(CategoryNotFoundException::new);

        if (categoryRepository.existsByUserIdAndNameIgnoreCaseAndIdNot(userId, request.name(), categoryId)) {
            throw new DuplicateCategoryException();
        }

        category.updateDetails(request.name(), request.description(), request.color());
        return CategoryResponse.from(categoryRepository.saveAndFlush(category));
    }

    @Transactional
    public void deletePersonal(Long userId, Long categoryId) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(CategoryNotFoundException::new);

        categoryRepository.delete(category);
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> findGlobal() {
        return categoryRepository.findAllByUserIsNullOrderByNameAsc()
                .stream()
                .map(CategoryResponse::from)
                .toList();
    }

    @Transactional
    public CategoryResponse createGlobal(CategoryRequest request) {
        if (categoryRepository.existsByUserIdIsNullAndNameIgnoreCase(request.name())) {
            throw new DuplicateCategoryException();
        }

        Category category = new Category(null, request.name(), request.description(), request.color());
        return CategoryResponse.from(categoryRepository.saveAndFlush(category));
    }

    @Transactional
    public CategoryResponse updateGlobal(Long categoryId, CategoryRequest request) {
        Category category = findGlobalCategory(categoryId);

        if (categoryRepository.existsByUserIdIsNullAndNameIgnoreCaseAndIdNot(request.name(), categoryId)) {
            throw new DuplicateCategoryException();
        }

        category.updateDetails(request.name(), request.description(), request.color());
        category.activate();
        return CategoryResponse.from(categoryRepository.saveAndFlush(category));
    }

    @Transactional
    public CategoryResponse deactivateGlobal(Long categoryId) {
        Category category = findGlobalCategory(categoryId);
        category.deactivate();
        return CategoryResponse.from(categoryRepository.saveAndFlush(category));
    }

    private Category findGlobalCategory(Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(CategoryNotFoundException::new);

        if (!category.isGlobal()) {
            throw new ForbiddenOperationException("Solo se pueden administrar categorías globales desde este recurso.");
        }

        return category;
    }
}
