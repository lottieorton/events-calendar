package io.nology.events.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import io.nology.events.auth.AuthService.AuthResult;
import io.nology.events.auth.dtos.LoginRequest;
import io.nology.events.common.exceptions.UnauthorizedException;
import io.nology.events.user.UserRepository;
import io.nology.events.user.entities.User;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    private AuthService authService;

    @BeforeEach
    public void setUp() {
        when(this.passwordEncoder.encode("dummy-password-for-timing-safety")).thenReturn("dummy-hash");
        this.authService = new AuthService(this.userRepository, this.passwordEncoder, this.jwtService);
    }

    @Test
    public void login_ValidCredentials_ReturnsUserAndToken() {
        User user = new User("alice@example.com", "Alice", "Smith", "stored-bcrypt-hash");
        user.setId(1L);
        LoginRequest data = new LoginRequest("alice@example.com", "password123");

        when(this.userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        when(this.passwordEncoder.matches("password123", "stored-bcrypt-hash")).thenReturn(true);
        when(this.jwtService.generateToken(user)).thenReturn("signed-jwt-token");

        AuthResult result = this.authService.login(data);

        assertNotNull(result);
        assertEquals(user, result.user());
        assertEquals("signed-jwt-token", result.token());
    }

    @Test
    public void login_MixedCaseEmailWithWhitespace_NormalizesEmailAndSucceeds() {
        User user = new User("alice@example.com", "Alice", "Smith", "stored-bcrypt-hash");
        user.setId(1L);
        LoginRequest data = new LoginRequest("  ALICE@Example.com  ", "password123");

        when(this.userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        when(this.passwordEncoder.matches("password123", "stored-bcrypt-hash")).thenReturn(true);
        when(this.jwtService.generateToken(user)).thenReturn("signed-jwt-token");

        AuthResult result = this.authService.login(data);

        verify(this.userRepository).findByEmail("alice@example.com");
        assertEquals("signed-jwt-token", result.token());
    }

    @Test
    public void login_WrongPassword_ThrowsUnauthorizedException() {
        User user = new User("alice@example.com", "Alice", "Smith", "stored-bcrypt-hash");
        LoginRequest data = new LoginRequest("alice@example.com", "wrong-password");

        when(this.userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        when(this.passwordEncoder.matches("wrong-password", "stored-bcrypt-hash")).thenReturn(false);

        UnauthorizedException ex = assertThrows(
            UnauthorizedException.class,
            () -> this.authService.login(data)
        );
        assertEquals("Invalid email or password", ex.getMessage());
    }

    @Test
    public void login_UnknownEmail_PerformsDummyCheckAndThrowsSameUnauthorizedException() {
        LoginRequest data = new LoginRequest("unknown@example.com", "password123");

        when(this.userRepository.findByEmail("unknown@example.com")).thenReturn(Optional.empty());
        when(this.passwordEncoder.matches(eq("password123"), anyString())).thenReturn(false);

        UnauthorizedException ex = assertThrows(
            UnauthorizedException.class,
            () -> this.authService.login(data)
        );
        assertEquals("Invalid email or password", ex.getMessage());
        verify(this.passwordEncoder).matches("password123", "dummy-hash");
    }
}
