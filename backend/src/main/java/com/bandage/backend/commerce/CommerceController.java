package com.bandage.backend.commerce;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.bandage.backend.auth.AccountService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/commerce")
class CommerceController {
    private final AccountService accounts;
    private final SavedCheckoutService saved;
    private final OrderService orders;
    private final CartService cart;

    CommerceController(AccountService accounts, SavedCheckoutService saved, OrderService orders, CartService cart) {
        this.accounts = accounts;
        this.saved = saved;
        this.orders = orders;
        this.cart = cart;
    }

    @GetMapping("/cart")
    ResponseEntity<List<CartService.Item>> cart(@RequestHeader(value = "Authorization", required = false) String bearer) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(cart.items(accounts.accountId(bearer)));
    }

    @PostMapping("/cart")
    ResponseEntity<List<CartService.Item>> changeCart(@RequestHeader(value = "Authorization", required = false) String bearer,
                                                      @Valid @RequestBody CartChange input) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(cart.change(accounts.accountId(bearer), input));
    }

    @GetMapping("/user/address")
    ResponseEntity<List<Map<String, Object>>> addresses(@RequestHeader(value = "Authorization", required = false) String bearer) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(saved.addresses(accounts.accountId(bearer)));
    }

    @PostMapping("/user/address")
    @ResponseStatus(HttpStatus.CREATED)
    SavedId createAddress(@RequestHeader(value = "Authorization", required = false) String bearer,
                          @Valid @RequestBody AddressInput input) {
        return new SavedId(saved.saveAddress(accounts.accountId(bearer), input, false));
    }

    @PutMapping("/user/address")
    SavedId updateAddress(@RequestHeader(value = "Authorization", required = false) String bearer,
                          @Valid @RequestBody AddressInput input) {
        return new SavedId(saved.saveAddress(accounts.accountId(bearer), input, true));
    }

    @DeleteMapping("/user/address/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteAddress(@RequestHeader(value = "Authorization", required = false) String bearer, @PathVariable long id) {
        saved.deleteAddress(accounts.accountId(bearer), id);
    }

    @GetMapping("/user/card")
    ResponseEntity<List<SavedCheckoutService.TestCard>> cards(@RequestHeader(value = "Authorization", required = false) String bearer) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(saved.cards(accounts.accountId(bearer)));
    }

    @PostMapping("/user/card")
    @ResponseStatus(HttpStatus.CREATED)
    SavedId createCard(@RequestHeader(value = "Authorization", required = false) String bearer,
                       @Valid @RequestBody CardInput input) {
        return new SavedId(saved.saveCard(accounts.accountId(bearer), input, false));
    }

    @PutMapping("/user/card")
    SavedId updateCard(@RequestHeader(value = "Authorization", required = false) String bearer,
                       @Valid @RequestBody CardInput input) {
        return new SavedId(saved.saveCard(accounts.accountId(bearer), input, true));
    }

    @DeleteMapping("/user/card/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteCard(@RequestHeader(value = "Authorization", required = false) String bearer, @PathVariable long id) {
        saved.deleteCard(accounts.accountId(bearer), id);
    }

    @GetMapping("/order")
    ResponseEntity<List<Map<String, Object>>> history(@RequestHeader(value = "Authorization", required = false) String bearer) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(orders.history(accounts.accountId(bearer)));
    }

    @PostMapping("/order")
    ResponseEntity<SavedId> createOrder(@RequestHeader(value = "Authorization", required = false) String bearer,
                                        @Valid @RequestBody OrderInput input) {
        var order = orders.create(accounts.accountId(bearer), input);
        return ResponseEntity.status(order.created() ? HttpStatus.CREATED : HttpStatus.OK).body(new SavedId(order.id()));
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Map<String, String>> error(ResponseStatusException exception) {
        return ResponseEntity.status(exception.getStatusCode()).body(Map.of("message", exception.getReason()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, String> invalidInput(MethodArgumentNotValidException exception) {
        var field = exception.getBindingResult().getFieldError();
        return Map.of("message", field == null ? "Invalid checkout details." : "Check " + field.getField() + ".");
    }

    record SavedId(long id) {}

    record CartChange(@NotNull UUID request_key, @NotNull CartService.Change change,
                      @NotEmpty @Size(max = 1000) List<@NotNull @Valid CartItem> items) {}

    record CartItem(@Positive long product_id, @Min(1) @Max(10000) int count) {}

    record AddressInput(@Positive Long id,
                        @NotBlank @Size(max = 100) String title,
                        @NotBlank @Size(max = 100) String name,
                        @NotBlank @Size(max = 100) String surname,
                        @NotBlank @Size(max = 32) String phone,
                        @NotBlank @Size(max = 80) String city,
                        @NotBlank @Size(max = 100) String district,
                        @NotBlank @Size(max = 600) String neighborhood) {}

    record CardInput(@Positive Long id, @Pattern(regexp = "4242424242424242") String card_no,
                     @NotNull @Min(1) @Max(12) Integer expire_month,
                     @NotNull @Min(2000) @Max(9999) Integer expire_year,
                     @NotBlank @Size(max = 100) String name_on_card) {}

    record OrderInput(@NotNull UUID request_key,
                      @Positive long address_id, @Positive long billing_address_id, @Positive long card_id,
                      @Min(1) @Max(3) int installments,
                      @NotNull @PositiveOrZero @Digits(integer = 12, fraction = 2) BigDecimal price,
                      @NotEmpty @Size(max = 100) List<@NotNull @Valid OrderItem> products) {}

    record OrderItem(@Positive long product_id, @Min(1) @Max(10000) int count,
                     @Size(max = 500) String detail) {}
}
