package com.bandage.backend.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@Service
public class AccountService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final Pbkdf2PasswordEncoder passwords = Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8();
    private final String unmatchedPassword = passwords.encode(randomToken());
    private final JdbcClient jdbc;
    private final ObjectMapper json;
    private final ActivationMail mail;
    private final boolean requireVerification;

    AccountService(JdbcClient jdbc, ObjectMapper json, ActivationMail mail,
                   @Value("${bandage.auth.require-email-verification}") boolean requireVerification) {
        this.jdbc = jdbc;
        this.json = json;
        this.mail = mail;
        this.requireVerification = requireVerification;
    }

    @Transactional
    public boolean signup(AccountController.Signup input) {
        if (requireVerification) mail.requireConfigured();
        int role = input.role_id();
        if ((role != 2 && role != 3) || (role == 2 && input.store() == null)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a valid signup role and fill in the required store information.");
        }

        String email = normalize(input.email());
        String token = requireVerification ? randomToken() : null;
        int created = jdbc.sql("""
                INSERT INTO accounts (email, name, password_hash, role_id, store,
                    activation_required, activation_digest, activation_expires_at, activation_sent_at)
                VALUES (:email, :name, :password, :role, CAST(:store AS jsonb),
                    :required, :digest,
                    CASE WHEN :required THEN CURRENT_TIMESTAMP + interval '24 hours' END,
                    CASE WHEN :required THEN CURRENT_TIMESTAMP END)
                ON CONFLICT (email) DO NOTHING
                """).param("email", email).param("name", input.name().strip())
                .param("password", passwords.encode(input.password())).param("role", role)
                .param("store", role == 2 ? json.writeValueAsString(input.store()) : null)
                .param("required", requireVerification)
                .param("digest", token == null ? null : digest(token)).update();
        if (created == 1 && requireVerification) mail.send(email, token);
        return requireVerification;
    }

    @Transactional
    public void resend(String address) {
        mail.requireConfigured();
        String email = normalize(address);
        String token = randomToken();
        int changed = jdbc.sql("""
                UPDATE accounts
                SET activation_digest = :digest, activation_expires_at = CURRENT_TIMESTAMP + interval '24 hours',
                    activation_sent_at = CURRENT_TIMESTAMP
                WHERE email = :email AND verified_at IS NULL
                    AND (activation_sent_at IS NULL OR activation_sent_at <= CURRENT_TIMESTAMP - interval '2 minutes')
                """).param("digest", digest(token)).param("email", email).update();
        if (changed == 1) mail.send(email, token);
    }

    public void activate(String token) {
        int changed = jdbc.sql("""
                UPDATE accounts SET verified_at = CURRENT_TIMESTAMP, activation_digest = NULL, activation_expires_at = NULL
                WHERE activation_digest = :digest AND activation_expires_at > CURRENT_TIMESTAMP AND verified_at IS NULL
                """).param("digest", digest(token)).update();
        if (changed != 1) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This link is invalid or expired. Request a new email.");
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public Session login(AccountController.Login input) {
        var account = jdbc.sql("""
                SELECT id, email, name, role_id, password_hash,
                    (NOT activation_required OR verified_at IS NOT NULL) AS can_sign_in,
                    (verified_at IS NOT NULL) AS email_verified,
                    COALESCE(failed_logins >= 8 AND
                        login_window_started_at > CURRENT_TIMESTAMP - interval '5 minutes', false) AS throttled
                FROM accounts WHERE email = :email FOR UPDATE
                """).param("email", normalize(input.email())).query(LoginAccount.class).optional();
        if (account.map(LoginAccount::throttled).orElse(false)) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many sign-in attempts. Try again in five minutes.");
        }
        boolean valid = passwords.matches(input.password(), account.map(LoginAccount::passwordHash).orElse(unmatchedPassword));
        if (!valid || account.isEmpty()) {
            account.ifPresent(user -> recordFailedLogin(user.id()));
            throw unauthorized();
        }
        LoginAccount user = account.get();
        if (!user.canSignIn()) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Verify your Bandage email before signing in.");

        String token = randomToken();
        jdbc.sql("UPDATE accounts SET failed_logins = 0, login_window_started_at = NULL WHERE id = :id")
                .param("id", user.id()).update();
        jdbc.sql("DELETE FROM account_sessions WHERE account_id = :id AND expires_at <= CURRENT_TIMESTAMP")
                .param("id", user.id()).update();
        jdbc.sql("""
                INSERT INTO account_sessions (digest, account_id, expires_at)
                VALUES (:digest, :id, CURRENT_TIMESTAMP + make_interval(hours => :hours))
                """).param("digest", digest(token)).param("id", user.id())
                .param("hours", Boolean.TRUE.equals(input.rememberMe()) ? 24 * 14 : 12).update();
        return new Session(token, new User(user.id(), user.email(), user.name(), user.roleId(), user.emailVerified()));
    }

    private void recordFailedLogin(long id) {
        jdbc.sql("""
                UPDATE accounts SET
                    failed_logins = CASE
                        WHEN login_window_started_at > CURRENT_TIMESTAMP - interval '5 minutes' THEN failed_logins + 1
                        ELSE 1 END,
                    login_window_started_at = CASE
                        WHEN login_window_started_at > CURRENT_TIMESTAMP - interval '5 minutes' THEN login_window_started_at
                        ELSE CURRENT_TIMESTAMP END
                WHERE id = :id
                """).param("id", id).update();
    }

    public User user(String authorization) {
        return jdbc.sql("""
                SELECT a.id, a.email, a.name, a.role_id, (a.verified_at IS NOT NULL) AS email_verified FROM accounts a
                JOIN account_sessions s ON s.account_id = a.id
                WHERE s.digest = :digest AND s.expires_at > CURRENT_TIMESTAMP
                    AND (NOT a.activation_required OR a.verified_at IS NOT NULL)
                """).param("digest", sessionDigest(authorization)).query(User.class).optional()
                .orElseThrow(AccountService::unauthorized);
    }

    public long accountId(String authorization) {
        return user(authorization).id();
    }

    public void logout(String authorization) {
        jdbc.sql("DELETE FROM account_sessions WHERE digest = :digest")
                .param("digest", sessionDigest(authorization)).update();
    }

    private static String sessionDigest(String authorization) {
        if (authorization == null || !authorization.matches("Bearer [A-Za-z0-9_-]{43}")) throw unauthorized();
        return digest(authorization.substring(7));
    }

    private static ResponseStatusException unauthorized() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials or expired session.");
    }

    private static String normalize(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }

    private static String randomToken() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String digest(String token) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }

    record LoginAccount(long id, String email, String name, int roleId, String passwordHash,
                        boolean canSignIn, boolean emailVerified, boolean throttled) {}
    record User(long id, String email, String name, int roleId, boolean emailVerified) {}
    record Session(String token, User user) {}
}
