package com.bandage.backend.commerce;

import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

@Service
class SavedCheckoutService {
    private static final String CARD_FIELDS = "id, last_four, expire_month, expire_year, name_on_card";
    private static final TypeReference<Map<String, Object>> DETAILS = new TypeReference<>() {};
    private final JdbcClient jdbc;
    private final ObjectMapper json;

    SavedCheckoutService(JdbcClient jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    List<Map<String, Object>> addresses(long owner) {
        return jdbc.sql("""
                SELECT id, details FROM account_addresses WHERE account_id = :owner ORDER BY id
                """).param("owner", owner).query((row, number) -> withId(row.getLong("id"), row.getString("details"))).list();
    }

    Map<String, Object> addressForOrder(long owner, long id) {
        return jdbc.sql("""
                SELECT id, details FROM account_addresses WHERE account_id = :owner AND id = :id FOR SHARE
                """).param("owner", owner).param("id", id)
                .query((row, number) -> withId(row.getLong("id"), row.getString("details"))).optional()
                .orElseThrow(() -> notFound("Address"));
    }

    long saveAddress(long owner, CommerceController.AddressInput input, boolean update) {
        if (update && input.id() == null) throw badRequest("Choose an address to update.");
        var details = Map.of("title", input.title().strip(), "name", input.name().strip(),
                "surname", input.surname().strip(), "phone", input.phone().strip(), "city", input.city().strip(),
                "district", input.district().strip(), "neighborhood", input.neighborhood().strip());
        var query = update
                ? jdbc.sql("""
                        UPDATE account_addresses SET details = CAST(:details AS jsonb)
                        WHERE account_id = :owner AND id = :id RETURNING id
                        """).param("id", input.id())
                : jdbc.sql("""
                        INSERT INTO account_addresses (account_id, details)
                        VALUES (:owner, CAST(:details AS jsonb)) RETURNING id
                        """);
        return query.param("owner", owner).param("details", json.writeValueAsString(details))
                .query(Long.class).optional().orElseThrow(() -> notFound("Address"));
    }

    void deleteAddress(long owner, long id) {
        int deleted = jdbc.sql("DELETE FROM account_addresses WHERE account_id = :owner AND id = :id")
                .param("owner", owner).param("id", id).update();
        if (deleted == 0) throw notFound("Address");
    }

    List<TestCard> cards(long owner) {
        return jdbc.sql("SELECT " + CARD_FIELDS + " FROM account_test_cards WHERE account_id = :owner ORDER BY id")
                .param("owner", owner).query(TestCard.class).list();
    }

    TestCard cardForOrder(long owner, long id) {
        return jdbc.sql("SELECT " + CARD_FIELDS + " FROM account_test_cards WHERE account_id = :owner AND id = :id FOR SHARE")
                .param("owner", owner).param("id", id).query(TestCard.class).optional()
                .orElseThrow(() -> notFound("Test card"));
    }

    long saveCard(long owner, CommerceController.CardInput input, boolean update) {
        if (update && input.id() == null) throw badRequest("Choose a card to update.");
        if (!update && input.card_no() == null) throw badRequest("Enter the demo card number.");
        checkExpiry(input.expire_month(), input.expire_year());

        var query = update
                ? jdbc.sql("""
                        UPDATE account_test_cards SET expire_month = :month, expire_year = :year, name_on_card = :name
                        WHERE account_id = :owner AND id = :id RETURNING id
                        """).param("id", input.id())
                : jdbc.sql("""
                        INSERT INTO account_test_cards (account_id, last_four, expire_month, expire_year, name_on_card)
                        VALUES (:owner, '4242', :month, :year, :name) RETURNING id
                        """);
        return query.param("owner", owner).param("month", input.expire_month()).param("year", input.expire_year())
                .param("name", input.name_on_card().strip()).query(Long.class).optional()
                .orElseThrow(() -> notFound("Test card"));
    }

    void deleteCard(long owner, long id) {
        int deleted = jdbc.sql("DELETE FROM account_test_cards WHERE account_id = :owner AND id = :id")
                .param("owner", owner).param("id", id).update();
        if (deleted == 0) throw notFound("Test card");
    }

    private Map<String, Object> withId(long id, String details) {
        Map<String, Object> result = json.readValue(details, DETAILS);
        result.put("id", id);
        return result;
    }

    static void checkExpiry(int month, int year) {
        if (YearMonth.of(year, month).isBefore(YearMonth.now(ZoneOffset.UTC))) {
            throw badRequest("Choose a current or future card expiry date.");
        }
    }

    private static ResponseStatusException notFound(String resource) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, resource + " not found.");
    }

    private static ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    record TestCard(long id, String last_four, int expire_month, int expire_year, String name_on_card) {
        @JsonProperty("payment_options")
        public List<Integer> paymentOptions() {
            return List.of(1, 2, 3);
        }
    }
}
