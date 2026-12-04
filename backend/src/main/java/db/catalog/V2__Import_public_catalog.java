package db.catalog;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.sql.Connection;
import java.time.Duration;

import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

public class V2__Import_public_catalog extends BaseJavaMigration {

    private static final String UPSTREAM = "https://workintech-fe-ecommerce.onrender.com";

    @Override
    public void migrate(Context context) throws Exception {
        HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
        JsonMapper json = new JsonMapper();
        JsonNode categories = get(client, json, "/categories");
        JsonNode page = get(client, json, "/products?limit=-1");
        JsonNode products = page.path("products");
        if (!categories.isArray() || categories.isEmpty() || !products.isArray()
                || products.isEmpty() || products.size() != page.path("total").asInt()) {
            throw new IllegalStateException("Workintech returned an incomplete public catalog");
        }

        Connection db = context.getConnection();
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

    private static JsonNode get(HttpClient client, JsonMapper json, String path) throws Exception {
        var request = HttpRequest.newBuilder(URI.create(UPSTREAM + path))
                .timeout(Duration.ofSeconds(60))
                .GET()
                .build();
        var response = client.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new IllegalStateException("Workintech catalog responded with HTTP " + response.statusCode());
        }
        return json.readTree(response.body());
    }
}
