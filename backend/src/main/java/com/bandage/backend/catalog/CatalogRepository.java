package com.bandage.backend.catalog;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Repository
public class CatalogRepository {

    private static final String PRODUCT_COLUMNS =
            "id, name, description, price, stock, store_id, category_id, rating, sell_count, images";

    private final JdbcClient jdbc;
    private final ObjectMapper json;

    public CatalogRepository(JdbcClient jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    public List<Category> categories() {
        return jdbc.sql("SELECT id, code, title, img, rating, gender FROM categories ORDER BY id")
                .query(Category.class)
                .list();
    }

    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public ProductPage products(Long categoryId, String filter, Sort sort, int limit, int offset) {
        String where = """
                 WHERE (:allCategories OR category_id = :categoryId)
                   AND (name ILIKE :filter OR description ILIKE :filter)
                """;
        Map<String, ?> parameters = Map.of(
                "allCategories", categoryId == null,
                "categoryId", categoryId == null ? 0L : categoryId,
                "filter", "%" + filter + "%"
        );

        long total = jdbc.sql("SELECT count(*) FROM products" + where)
                .params(parameters)
                .query(Long.class)
                .single();
        List<Product> products = jdbc.sql("SELECT " + PRODUCT_COLUMNS + " FROM products" + where
                        + " ORDER BY " + sort.column() + " " + sort.direction() + ", id ASC"
                        + " LIMIT NULLIF(:limit, -1) OFFSET :offset")
                .params(parameters)
                .param("limit", limit < 0 ? -1 : limit)
                .param("offset", offset)
                .query(this::mapProduct)
                .list();
        return new ProductPage(products, total);
    }

    public Optional<Product> product(long id) {
        return jdbc.sql("SELECT " + PRODUCT_COLUMNS + " FROM products WHERE id = :id")
                .param("id", id)
                .query(this::mapProduct)
                .optional();
    }

    private Product mapProduct(ResultSet row, int rowNumber) throws SQLException {
        return new Product(
                row.getLong("id"),
                row.getString("name"),
                row.getString("description"),
                row.getBigDecimal("price"),
                row.getInt("stock"),
                row.getLong("store_id"),
                row.getLong("category_id"),
                row.getBigDecimal("rating"),
                row.getInt("sell_count"),
                json.readTree(row.getString("images"))
        );
    }

    record Category(long id, String code, String title, String img, BigDecimal rating, String gender) {}

    record Product(long id, String name, String description, BigDecimal price, int stock,
                   @JsonProperty("store_id") long storeId,
                   @JsonProperty("category_id") long categoryId, BigDecimal rating,
                   @JsonProperty("sell_count") int sellCount, JsonNode images) {}

    record ProductPage(List<Product> products, long total) {}

    record Sort(String column, String direction) {}
}
