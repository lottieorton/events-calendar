package io.nology.events.auth;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import io.nology.events.auth.dtos.LoginRequest;
import io.nology.events.auth.dtos.RegisterRequest;
import io.nology.events.calendar.CalendarService;
import io.nology.events.calendar.dtos.CreateCalendarRequest;
import io.nology.events.calendar.entities.CalendarColor;
import io.nology.events.common.exceptions.ConflictException;
import io.nology.events.common.exceptions.UnauthorizedException;
import io.nology.events.user.UserRepository;
import io.nology.events.user.entities.User;

@Service
public class AuthService {

    private static final String INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";

    private final UserRepository userRepository;
    private final CalendarService calendarService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final String dummyPasswordHash;

    public record AuthResult(User user, String token) {}

    public AuthService(
        UserRepository userRepository,
        CalendarService calendarService,
        PasswordEncoder passwordEncoder,
        JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.calendarService = calendarService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.dummyPasswordHash = passwordEncoder.encode("dummy-password-for-timing-safety");
    }

    @Transactional
    public AuthResult register(RegisterRequest data) {
        String normalizedEmail = data.email().trim().toLowerCase();
        if (this.userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists");
        }

        User newUser = new User(
            normalizedEmail,
            data.firstName().trim(),
            data.lastName().trim(),
            this.passwordEncoder.encode(data.password())
        );
        User savedUser = this.userRepository.saveAndFlush(newUser);
        this.calendarService.create(
            new CreateCalendarRequest("Personal", CalendarColor.PURPLE),
            savedUser
        );
        String token = this.jwtService.generateToken(savedUser);

        return new AuthResult(savedUser, token);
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
