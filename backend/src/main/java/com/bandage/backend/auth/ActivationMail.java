package com.bandage.backend.auth;

import java.net.URI;
import java.time.Duration;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Component
class ActivationMail {
    private final RestClient mail;
    private final String key;
    private final String sender;
    private final URI activationPage;

    ActivationMail(@Value("${bandage.auth.mail-api-url:https://api.resend.com}") String baseUrl,
                   @Value("${bandage.auth.mail-api-key:}") String key,
                   @Value("${bandage.auth.mail-from:}") String sender,
                   @Value("${bandage.auth.activation-page:https://e-commerce-project-jet-kappa.vercel.app/verify-email}") URI activationPage) {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(4));
        factory.setReadTimeout(Duration.ofSeconds(8));
        this.mail = RestClient.builder().baseUrl(baseUrl).requestFactory(factory).build();
        this.key = key;
        this.sender = sender;
        this.activationPage = activationPage;
    }

    void requireConfigured() {
        if (key.isBlank() || sender.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Email verification is temporarily unavailable.");
        }
    }

    void send(String email, String token) {
        requireConfigured();
        try {
            mail.post().uri("/emails").headers(headers -> headers.setBearerAuth(key))
                    .body(Map.of(
                            "from", sender,
                            "to", List.of(email),
                            "subject", "Verify your Bandage account",
                            "text", "Verify your email address using this link within 24 hours:\n\n"
                                    + activationPage + "#" + token + "\n\nIf you did not request this, you can ignore this email."
                    ))
                    .retrieve().toBodilessEntity();
        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Verification email could not be sent. Try again later.");
        }
    }
}
