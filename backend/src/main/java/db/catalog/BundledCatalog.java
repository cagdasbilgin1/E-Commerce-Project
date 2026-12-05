package db.catalog;

import java.sql.Connection;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

public final class BundledCatalog {
    private BundledCatalog() {}

    public static void seedEmptyCatalog(Connection db) throws Exception {
        try (var statement = db.prepareStatement("""
                SELECT EXISTS (SELECT 1 FROM categories) AND EXISTS (SELECT 1 FROM products)
                """); var result = statement.executeQuery()) {
            if (result.next() && result.getBoolean(1)) return;
        }

        JsonMapper json = new JsonMapper();
        JsonNode catalog;
        try (var input = BundledCatalog.class.getResourceAsStream("/db/catalog/catalog.json")) {
            if (input == null) throw new IllegalStateException("Bundled catalog is missing");
            catalog = json.readTree(input);
        }
        JsonNode categories = catalog.path("categories");
        JsonNode products = catalog.path("products");
        if (!categories.isArray() || categories.isEmpty() || !products.isArray() || products.isEmpty()) {
            throw new IllegalStateException("Bundled catalog is incomplete");
        }

        try (var statement = db.prepareStatement("""
                INSERT INTO categories (id, code, title, img, rating, gender)
                SELECT id, code, title, img, rating, gender
                FROM jsonb_to_recordset(CAST(? AS jsonb))
                    AS item(id bigint, code text, title text, img text, rating numeric, gender text)
                ON CONFLICT (id) DO NOTHING
                """)) {
            statement.setString(1, json.writeValueAsString(categories));
            statement.executeUpdate();
        }
        try (var statement = db.prepareStatement("""
                INSERT INTO products (id, name, description, price, stock, store_id, category_id, rating, sell_count, images)
                SELECT id, name, description, price, stock, store_id, category_id, rating, sell_count, images
                FROM jsonb_to_recordset(CAST(? AS jsonb))
                    AS item(id bigint, name text, description text, price numeric, stock integer,
                        store_id bigint, category_id bigint, rating numeric, sell_count integer, images jsonb)
                ON CONFLICT (id) DO NOTHING
                """)) {
            statement.setString(1, json.writeValueAsString(products));
            statement.executeUpdate();
        }
    }
}
