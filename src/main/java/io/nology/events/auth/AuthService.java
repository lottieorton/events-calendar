package io.nology.events.auth;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import io.nology.events.auth.dtos.LoginRequest;
import io.nology.events.common.exceptions.UnauthorizedException;
import io.nology.events.user.UserRepository;
import io.nology.events.user.entities.User;

@Service
public class AuthService {

    private static final String INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final String dummyPasswordHash;

    public record AuthResult(User user, String token) {}

    public AuthService(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.dummyPasswordHash = passwordEncoder.encode("dummy-password-for-timing-safety");
    }

    public AuthResult login(LoginRequest data) {
        String normalizedEmail = data.email().trim().toLowerCase();
        Optional<User> foundUser = this.userRepository.findByEmail(normalizedEmail);

        if (foundUser.isEmpty()) {
            this.passwordEncoder.matches(data.password(), this.dummyPasswordHash);
            throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
        }

        User user = foundUser.get();
        if (!this.passwordEncoder.matches(data.password(), user.getPasswordHash())) {
            throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
        }

        String token = this.jwtService.generateToken(user);
        return new AuthResult(user, token);
    }
}
