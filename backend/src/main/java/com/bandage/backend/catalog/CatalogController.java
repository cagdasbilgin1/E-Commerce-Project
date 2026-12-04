package com.bandage.backend.catalog;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;

import static com.bandage.backend.catalog.CatalogRepository.Category;
import static com.bandage.backend.catalog.CatalogRepository.Product;
import static com.bandage.backend.catalog.CatalogRepository.ProductPage;
import static com.bandage.backend.catalog.CatalogRepository.Sort;

@RestController
public class CatalogController {

    private static final Set<String> SORT_COLUMNS = Set.of(
            "id", "name", "description", "price", "stock", "store_id", "category_id", "rating", "sell_count"
    );
    private static final Set<String> SORT_DIRECTIONS = Set.of("ASC", "DESC");

    private final CatalogRepository catalog;

    public CatalogController(CatalogRepository catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/categories")
    public List<Category> categories() {
        return catalog.categories();
    }

    @GetMapping("/products")
    public ProductPage products(@RequestParam(defaultValue = "") String category,
                                @RequestParam(defaultValue = "") String filter,
                                @RequestParam(defaultValue = "id:asc") String sort,
                                @RequestParam(defaultValue = "25") int limit,
                                @RequestParam(defaultValue = "0") int offset) {
        Sort order = parseSort(sort);
        if (offset < 0) {
            throw new IllegalArgumentException("offset must be non-negative");
        }

        Long categoryId = null;
        if (!category.isEmpty()) {
            try {
                categoryId = Long.valueOf(category);
            } catch (NumberFormatException exception) {
                return new ProductPage(List.of(), 0);
            }
        }
        return catalog.products(categoryId, filter, order, limit, offset);
    }

    @GetMapping("/products/{productId}")
    public Product product(@PathVariable long productId) {
        return catalog.product(productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Map<String, String>> responseError(ResponseStatusException exception) {
        return ResponseEntity.status(exception.getStatusCode()).body(Map.of("message", exception.getReason()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, String> invalidQuery(IllegalArgumentException exception) {
        return Map.of("message", exception.getMessage());
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, String> invalidNumber(MethodArgumentTypeMismatchException exception) {
        return Map.of("message", exception.getName() + " must be an integer");
    }

    private static Sort parseSort(String sort) {
        String[] parts = sort.split(":", -1);
        String column = parts[0].toLowerCase(Locale.ROOT);
        String direction = parts.length == 1 ? "ASC" : parts[1].toUpperCase(Locale.ROOT);
        if (parts.length > 2 || !SORT_COLUMNS.contains(column) || !SORT_DIRECTIONS.contains(direction)) {
            throw new IllegalArgumentException("Invalid sort; use a product field and asc or desc");
        }
        return new Sort(column, direction);
    }
}
