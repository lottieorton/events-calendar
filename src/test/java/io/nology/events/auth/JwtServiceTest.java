package io.nology.events.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseCookie;

import io.nology.events.user.entities.User;

public class JwtServiceTest {

    private static final String VALID_SECRET = "test-jwt-secret-key-that-is-at-least-32-bytes-long-123456";

    private JwtService createJwtService(long expirationMs) {
        JwtProperties props = new JwtProperties(VALID_SECRET, expirationMs, "access_token", false);
        return new JwtService(props);
    }

    @Test
    public void generateToken_ValidUser_ReturnsSignedJwt() {
        JwtService jwtService = createJwtService(86400000L);
        User user = new User("alice@example.com", "Alice", "Smith", "hashed-pw");
        user.setId(42L);

        String token = jwtService.generateToken(user);

        assertNotNull(token);
        assertFalse(token.isBlank());
        assertEquals(3, token.split("\\.").length);
    }

    @Test
    public void extractUserId_ValidToken_ReturnsMatchingUserId() {
        JwtService jwtService = createJwtService(86400000L);
        User user = new User("alice@example.com", "Alice", "Smith", "hashed-pw");
        user.setId(42L);
        String token = jwtService.generateToken(user);

        Optional<Long> extractedId = jwtService.extractUserId(token);

        assertTrue(extractedId.isPresent());
        assertEquals(42L, extractedId.get());
    }

    @Test
    public void extractUserId_ExpiredToken_ReturnsEmpty() {
        JwtService jwtService = createJwtService(-1000L);
        User user = new User("alice@example.com", "Alice", "Smith", "hashed-pw");
        user.setId(42L);

        String expiredToken = jwtService.generateToken(user);

        Optional<Long> extractedId = jwtService.extractUserId(expiredToken);
        assertTrue(extractedId.isEmpty());
    }

    @Test
    public void extractUserId_MalformedOrBlankToken_ReturnsEmpty() {
        JwtService jwtService = createJwtService(86400000L);

        assertTrue(jwtService.extractUserId(null).isEmpty());
        assertTrue(jwtService.extractUserId("   ").isEmpty());
        assertTrue(jwtService.extractUserId("not.a.valid.jwt").isEmpty());
    }

    @Test
    public void extractUserId_SignedWithDifferentSecret_ReturnsEmpty() {
        JwtService signer = createJwtService(86400000L);
        JwtService otherVerifier = new JwtService(
            new JwtProperties("another-completely-different-32-byte-secret-key!!", 86400000L, "access_token", false)
        );

        User user = new User("alice@example.com", "Alice", "Smith", "hashed-pw");
        user.setId(42L);
        String token = signer.generateToken(user);

        assertTrue(otherVerifier.extractUserId(token).isEmpty());
    }

    @Test
    public void constructor_SecretShorterThan32Bytes_ThrowsIllegalArgumentException() {
        JwtProperties shortSecretProps = new JwtProperties("too-short-secret", 86400000L, "access_token", false);
        assertThrows(IllegalArgumentException.class, () -> new JwtService(shortSecretProps));
    }

    @Test
    public void buildAuthCookie_SetsHttpOnlyPathSameSiteAndMaxAge() {
        JwtService jwtService = createJwtService(3600000L);

        ResponseCookie cookie = jwtService.buildAuthCookie("sample-jwt-token");

        assertEquals("access_token", cookie.getName());
        assertEquals("sample-jwt-token", cookie.getValue());
        assertTrue(cookie.isHttpOnly());
        assertFalse(cookie.isSecure());
        assertEquals("/", cookie.getPath());
        assertEquals("Lax", cookie.getSameSite());
        assertEquals(Duration.ofMillis(3600000L), cookie.getMaxAge());
    }

    @Test
    public void buildClearAuthCookie_SetsEmptyValueZeroMaxAgeAndMatchingAttributes() {
        JwtService jwtService = createJwtService(3600000L);

        ResponseCookie cookie = jwtService.buildClearAuthCookie();

        assertEquals("access_token", cookie.getName());
        assertEquals("", cookie.getValue());
        assertTrue(cookie.isHttpOnly());
        assertFalse(cookie.isSecure());
        assertEquals("/", cookie.getPath());
        assertEquals("Lax", cookie.getSameSite());
        assertEquals(Duration.ZERO, cookie.getMaxAge());
    }
}
