package com.bandage.backend.commerce;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

@Service
class OrderService {
    private static final BigDecimal SHIPPING = new BigDecimal("29.99");
    private static final BigDecimal FREE_SHIPPING_MINIMUM = new BigDecimal("150.00");
    private static final TypeReference<Map<String, Object>> DETAILS = new TypeReference<>() {};
    private final JdbcClient jdbc;
    private final ObjectMapper json;
    private final SavedCheckoutService saved;

    OrderService(JdbcClient jdbc, ObjectMapper json, SavedCheckoutService saved) {
        this.jdbc = jdbc;
        this.json = json;
        this.saved = saved;
    }

    List<Map<String, Object>> history(long owner) {
        return jdbc.sql("""
                SELECT id, order_date, price, order_details FROM account_orders
                WHERE account_id = :owner ORDER BY order_date DESC, id DESC
                """).param("owner", owner).query((row, number) -> {
                    Map<String, Object> order = json.readValue(row.getString("order_details"), DETAILS);
                    order.put("id", row.getLong("id"));
                    order.put("order_date", row.getObject("order_date", OffsetDateTime.class).toString());
                    order.put("price", row.getBigDecimal("price"));
                    return order;
                }).list();
    }

    @Transactional
    public Confirmation create(long owner, CommerceController.OrderInput input) {
        // Serialize retries from one account before looking up the idempotency key.
        jdbc.sql("SELECT id FROM accounts WHERE id = :owner FOR UPDATE").param("owner", owner)
                .query(Long.class).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session."));
        String request = json.writeValueAsString(input);
        var previous = jdbc.sql("""
                SELECT id, request_details = CAST(:request AS jsonb) AS same_request FROM account_orders
                WHERE account_id = :owner AND request_key = :key
                """).param("owner", owner).param("key", input.request_key()).param("request", request)
                .query((row, number) -> new StoredOrder(row.getLong("id"), row.getBoolean("same_request"))).optional();
        if (previous.isPresent()) {
            if (!previous.get().sameRequest()) throw conflict("This checkout request has already been used.");
            return new Confirmation(previous.get().id(), false);
        }

        var shipping = saved.addressForOrder(owner, input.address_id());
        var billing = input.address_id() == input.billing_address_id()
                ? shipping : saved.addressForOrder(owner, input.billing_address_id());
        var card = saved.cardForOrder(owner, input.card_id());
        SavedCheckoutService.checkExpiry(card.expire_month(), card.expire_year());

        var ids = input.products().stream().map(CommerceController.OrderItem::product_id).toList();
        if (new HashSet<>(ids).size() != ids.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Each product must appear once.");
        }

        // Lock in a stable order so checkouts with overlapping products cannot oversell or deadlock.
        var products = jdbc.sql("""
                SELECT id, name, description, price, stock FROM products WHERE id IN (:ids) ORDER BY id FOR UPDATE
                """).param("ids", ids).query(Product.class).list();
        if (products.size() != ids.size()) throw conflict("A product in your cart is no longer available.");

        var lines = new ArrayList<Map<String, Object>>();
        BigDecimal subtotal = BigDecimal.ZERO;
        for (Product product : products) {
            var item = input.products().get(ids.indexOf(product.id()));
            if (product.stock() < item.count()) throw conflict("Insufficient stock for " + product.name() + ".");
            BigDecimal price = product.price().setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(price.multiply(BigDecimal.valueOf(item.count())));
            String detail = item.detail() == null || item.detail().isBlank() ? product.description() : item.detail();
            lines.add(Map.of("product_id", product.id(), "name", product.name(), "count", item.count(),
                    "detail", detail, "unit_price", price));
        }

        BigDecimal discount = subtotal.compareTo(FREE_SHIPPING_MINIMUM) >= 0 ? SHIPPING : BigDecimal.ZERO;
        BigDecimal total = subtotal.add(SHIPPING).subtract(discount);
        if (total.compareTo(input.price()) != 0) throw conflict("The cart total changed. Refresh the cart before retrying.");

        var snapshot = Map.of("shipping_address", shipping, "billing_address", billing, "card_last_four", card.last_four(),
                "installments", input.installments(), "payment_mode", "demo", "shipping", SHIPPING, "discount", discount,
                "products", List.copyOf(lines));
        long id = jdbc.sql("""
                INSERT INTO account_orders (account_id, request_key, request_details, price, order_details)
                VALUES (:owner, :key, CAST(:request AS jsonb), :price, CAST(:details AS jsonb))
                RETURNING id
                """).param("owner", owner).param("key", input.request_key()).param("request", request)
                .param("price", total).param("details", json.writeValueAsString(snapshot)).query(Long.class).single();
        for (var item : input.products()) {
            jdbc.sql("UPDATE products SET stock = stock - :count, sell_count = sell_count + :count WHERE id = :id")
                    .param("count", item.count()).param("id", item.product_id()).update();
        }
        return new Confirmation(id, true);
    }

    private static ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }

    record Confirmation(long id, boolean created) {}
    private record StoredOrder(long id, boolean sameRequest) {}
    private record Product(long id, String name, String description, BigDecimal price, int stock) {}
}
