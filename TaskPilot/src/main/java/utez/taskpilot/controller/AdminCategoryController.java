package utez.taskpilot.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import utez.taskpilot.dto.CategoryRequest;
import utez.taskpilot.dto.CategoryResponse;
import utez.taskpilot.service.CategoryService;

@RestController
@RequestMapping("/api/v1/admin/categories")
@PreAuthorize("hasRole('SUPERADMIN')")
public class AdminCategoryController {

    private final CategoryService categoryService;

    public AdminCategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<CategoryResponse> findAll() {
        return categoryService.findGlobal();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(@Valid @RequestBody CategoryRequest request) {
        return categoryService.createGlobal(request);
    }

    @PutMapping("/{categoryId}")
    public CategoryResponse update(
            @PathVariable Long categoryId,
            @Valid @RequestBody CategoryRequest request
    ) {
        return categoryService.updateGlobal(categoryId, request);
    }

    @DeleteMapping("/{categoryId}")
    public CategoryResponse deactivate(@PathVariable Long categoryId) {
        return categoryService.deactivateGlobal(categoryId);
    }
}
