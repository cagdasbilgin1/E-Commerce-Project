package com.bandage.backend.commerce;

import java.util.Comparator;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
class CartService {
    private final JdbcClient jdbc;
    private final ObjectMapper json;

    CartService(JdbcClient jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    List<Item> items(long owner) {
        return jdbc.sql("""
                SELECT c.quantity, c.checked, to_jsonb(p) AS product
                FROM account_cart_items c JOIN products p ON p.id = c.product_id
                WHERE c.account_id = :owner ORDER BY c.added_at, c.product_id
                """).param("owner", owner).query((row, number) ->
                new Item(row.getInt("quantity"), row.getBoolean("checked"), json.readTree(row.getString("product"))))
                .list();
    }

    @Transactional
    public List<Item> change(long owner, CommerceController.CartChange input) {
        lockOwner(owner);
        if (input.change() != Change.ADD && input.items().size() != 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose one cart item to update.");
        }
        String request = json.writeValueAsString(input);
        int inserted = jdbc.sql("""
                INSERT INTO account_cart_changes (account_id, request_key, request_details)
                VALUES (:owner, :key, CAST(:request AS jsonb)) ON CONFLICT DO NOTHING
                """).param("owner", owner).param("key", input.request_key()).param("request", request).update();
        if (inserted == 0) {
            boolean sameRequest = jdbc.sql("""
                    SELECT request_details = CAST(:request AS jsonb) FROM account_cart_changes
                    WHERE account_id = :owner AND request_key = :key
                    """).param("owner", owner).param("key", input.request_key()).param("request", request)
                    .query(Boolean.class).single();
            if (!sameRequest) throw new ResponseStatusException(HttpStatus.CONFLICT, "This cart request has already been used.");
            return items(owner);
        }

        var first = input.items().get(0);
        switch (input.change()) {
            case ADD -> input.items().stream().sorted(Comparator.comparingLong(CommerceController.CartItem::product_id))
                    .forEach(item -> add(owner, item.product_id(), item.count()));
            case DECREASE -> update(owner, first.product_id(), """
                    UPDATE account_cart_items SET quantity = GREATEST(quantity - 1, 1)
                    WHERE account_id = :owner AND product_id = :id
                    """);
            case TOGGLE -> update(owner, first.product_id(), """
                    UPDATE account_cart_items SET checked = NOT checked WHERE account_id = :owner AND product_id = :id
                    """);
            case REMOVE -> update(owner, first.product_id(), """
                    DELETE FROM account_cart_items WHERE account_id = :owner AND product_id = :id
                    """);
        }
        return items(owner);
    }

    void lockOwner(long owner) {
        jdbc.sql("SELECT id FROM accounts WHERE id = :owner FOR UPDATE").param("owner", owner)
                .query(Long.class).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session."));
    }

    private void add(long owner, long id, int quantity) {
        jdbc.sql("""
                INSERT INTO account_cart_items (account_id, product_id, quantity)
                SELECT :owner, id, :quantity FROM products WHERE id = :id
                ON CONFLICT (account_id, product_id) DO UPDATE
                SET quantity = LEAST(account_cart_items.quantity + EXCLUDED.quantity, 10000)
                """).param("owner", owner).param("id", id).param("quantity", quantity).update();
    }

    private void update(long owner, long id, String sql) {
        jdbc.sql(sql).param("owner", owner).param("id", id).update();
    }

    // The order and its cart deduction run under the same account lock and transaction.
    void deduct(long owner, long id, int quantity) {
        int removed = jdbc.sql("""
                DELETE FROM account_cart_items
                WHERE account_id = :owner AND product_id = :id AND quantity <= :quantity
                """).param("owner", owner).param("id", id).param("quantity", quantity).update();
        if (removed == 0) {
            jdbc.sql("""
                    UPDATE account_cart_items SET quantity = quantity - :quantity
                    WHERE account_id = :owner AND product_id = :id
                    """).param("owner", owner).param("id", id).param("quantity", quantity).update();
        }
    }

    enum Change { ADD, DECREASE, TOGGLE, REMOVE }
    record Item(int count, boolean checked, JsonNode product) {}
}
