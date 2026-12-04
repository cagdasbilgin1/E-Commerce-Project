package com.bandage.backend.auth;

import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/auth")
class AccountController {
    private final AccountService accounts;

    AccountController(AccountService accounts) {
        this.accounts = accounts;
    }

    @GetMapping("/roles")
    List<Role> roles() {
        return List.of(new Role(2, "Mağaza", "store"), new Role(3, "Müşteri", "customer"));
    }

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.ACCEPTED)
    SignupResult signup(@Valid @RequestBody Signup input) {
        return new SignupResult(accounts.signup(input));
    }

    @PostMapping("/resend")
    @ResponseStatus(HttpStatus.ACCEPTED)
    void resend(@Valid @RequestBody Address input) {
        accounts.resend(input.email());
    }

    @PostMapping("/activate")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void activate(@Valid @RequestBody Activation input) {
        accounts.activate(input.token());
    }

    @PostMapping("/login")
    ResponseEntity<AccountService.Session> login(@Valid @RequestBody Login input) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(accounts.login(input));
    }

    @GetMapping("/session")
    ResponseEntity<AccountService.User> session(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(accounts.user(authorization));
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@RequestHeader(value = "Authorization", required = false) String authorization) {
        accounts.logout(authorization);
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Map<String, String>> error(ResponseStatusException exception) {
        return ResponseEntity.status(exception.getStatusCode()).body(Map.of("message", exception.getReason()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, String> invalidInput(MethodArgumentNotValidException exception) {
        var error = exception.getBindingResult().getFieldError();
        return Map.of("message", error == null ? "Invalid account details." : "Check " + error.getField() + ".");
    }

    record Role(int id, String name, String code) {}
    record SignupResult(boolean verificationRequired) {}
    record Address(@NotBlank @Email @Size(max = 254) String email) {}
    record Activation(@NotBlank @Pattern(regexp = "[A-Za-z0-9_-]{43}") String token) {}
    record Login(@NotBlank @Email @Size(max = 254) String email, @NotNull @Size(max = 128) String password,
                 Boolean rememberMe) {}
    record Signup(@NotBlank @Size(min = 3, max = 100) String name, @NotBlank @Email @Size(max = 254) String email,
                  @NotNull @Size(min = 5, max = 128) String password, int role_id, @Valid Store store) {}
    record Store(@NotBlank @Size(min = 3, max = 100) String name,
                 @NotBlank @Pattern(regexp = "(?:\\+90|0)?5[0-9]{9}") String phone,
                 @NotBlank @Pattern(regexp = "T[0-9]{4}V[0-9]{6}") String tax_no,
                 @NotBlank @Pattern(regexp = "TR[0-9]{24}") String bank_account) {}
}
