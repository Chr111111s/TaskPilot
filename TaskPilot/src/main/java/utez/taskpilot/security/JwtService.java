package utez.taskpilot.security;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.WeakKeyException;
import utez.taskpilot.entity.RoleName;
import utez.taskpilot.entity.User;

@Service
public class JwtService {

    private final SecretKey signingKey;
    private final String issuer;
    private final Duration expiration;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.issuer}") String issuer,
            @Value("${app.jwt.expiration-minutes}") long expirationMinutes
    ) {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                    "JWT_SECRET no está configurado. Define una clave de al menos 32 caracteres."
            );
        }

        if (expirationMinutes <= 0) {
            throw new IllegalStateException("La expiración del token debe ser mayor que cero.");
        }

        try {
            this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        } catch (WeakKeyException exception) {
            throw new IllegalStateException(
                    "JWT_SECRET debe tener al menos 32 caracteres.",
                    exception
            );
        }

        this.issuer = issuer;
        this.expiration = Duration.ofMinutes(expirationMinutes);
    }

    public IssuedToken issue(User user) {
        Instant issuedAt = Instant.now();
        return issue(user, issuedAt, issuedAt.plus(expiration));
    }

    public IssuedToken issue(User user, Duration timeToLive) {
        Instant issuedAt = Instant.now();
        return issue(user, issuedAt, issuedAt.plus(timeToLive));
    }

    public AuthenticatedUser parse(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(signingKey)
                .requireIssuer(issuer)
                .build()
                .parseSignedClaims(token)
                .getPayload();

        String subject = claims.getSubject();
        String email = claims.get("email", String.class);
        String role = claims.get("role", String.class);

        if (subject == null || email == null || role == null) {
            throw new IllegalArgumentException("El token no contiene los datos requeridos.");
        }

        return new AuthenticatedUser(
                Long.valueOf(subject),
                email,
                RoleName.valueOf(role)
        );
    }

    public long expirationSeconds() {
        return expiration.toSeconds();
    }

    private IssuedToken issue(User user, Instant issuedAt, Instant expiresAt) {
        String token = Jwts.builder()
                .subject(user.getId().toString())
                .claim("email", user.getEmail())
                .claim("role", user.getRole().getName().name())
                .issuer(issuer)
                .issuedAt(Date.from(issuedAt))
                .expiration(Date.from(expiresAt))
                .signWith(signingKey)
                .compact();

        return new IssuedToken(token, expiresAt);
    }

    public record IssuedToken(String token, Instant expiresAt) {
    }

    public record AuthenticatedUser(Long id, String email, RoleName role) {
    }
}
