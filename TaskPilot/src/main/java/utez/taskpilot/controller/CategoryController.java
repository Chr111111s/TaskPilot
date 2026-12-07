package utez.taskpilot.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import utez.taskpilot.dto.CategoryRequest;
import utez.taskpilot.dto.CategoryResponse;
import utez.taskpilot.security.JwtService;
import utez.taskpilot.service.CategoryService;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<CategoryResponse> findAll(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @RequestParam(defaultValue = "false") boolean includeInactive
    ) {
        return categoryService.findAvailable(principal.id(), includeInactive);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @Valid @RequestBody CategoryRequest request
    ) {
        return categoryService.createPersonal(principal.id(), request);
    }

    @PutMapping("/{categoryId}")
    public CategoryResponse update(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long categoryId,
            @Valid @RequestBody CategoryRequest request
    ) {
        return categoryService.updatePersonal(principal.id(), categoryId, request);
    }

    @DeleteMapping("/{categoryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @AuthenticationPrincipal JwtService.AuthenticatedUser principal,
            @PathVariable Long categoryId
    ) {
        categoryService.deletePersonal(principal.id(), categoryId);
    }
}
