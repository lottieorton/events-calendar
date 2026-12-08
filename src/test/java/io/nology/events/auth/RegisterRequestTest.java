package io.nology.events.auth;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Set;
import java.util.stream.Collectors;

import org.junit.jupiter.api.Test;

import io.nology.events.auth.dtos.RegisterRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;

public class RegisterRequestTest {

    private static final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void validRequest_isValid() {
        var req = new RegisterRequest("alice@example.com", "Password123!", "Alice", "Smith");

        assertThat(validator.validate(req)).isEmpty();
    }

    @Test
    void nullEmail_isInvalid() {
        var req = new RegisterRequest(null, "Password123!", "Alice", "Smith");

        assertThat(violatedFields(req)).containsExactly("email");
    }

    @Test
    void blankEmail_isInvalid() {
        var req = new RegisterRequest("   ", "Password123!", "Alice", "Smith");

        assertThat(violatedFields(req)).containsExactly("email");
    }

    @Test
    void invalidEmailFormat_isInvalid() {
        var req = new RegisterRequest("not-an-email", "Password123!", "Alice", "Smith");

        assertThat(violatedFields(req)).containsExactly("email");
    }

    @Test
    void nullPassword_isInvalid() {
        var req = new RegisterRequest("alice@example.com", null, "Alice", "Smith");

        assertThat(violatedFields(req)).containsExactly("password");
    }

    @Test
    void blankPassword_isInvalid() {
        var req = new RegisterRequest("alice@example.com", "   ", "Alice", "Smith");

        assertThat(violatedFields(req)).containsExactly("password");
    }

    @Test
    void shortPassword_isInvalid() {
        var req = new RegisterRequest("alice@example.com", "Pass1!", "Alice", "Smith");

        assertThat(violatedFields(req)).containsExactly("password");
    }

    @Test
    void longPassword_isInvalid() {
        String seventyThreeCharPassword = "A!" + "a".repeat(71);
        var req = new RegisterRequest("alice@example.com", seventyThreeCharPassword, "Alice", "Smith");

        assertThat(violatedFields(req)).containsExactly("password");
    }

    @Test
    void passwordWithoutUppercase_isInvalid() {
        var req = new RegisterRequest("alice@example.com", "password123!", "Alice", "Smith");

        assertThat(violatedFields(req)).containsExactly("password");
    }

    @Test
    void passwordWithoutSpecialCharacter_isInvalid() {
        var req = new RegisterRequest("alice@example.com", "Password1234", "Alice", "Smith");

        assertThat(violatedFields(req)).containsExactly("password");
    }

    @Test
    void nullFirstName_isInvalid() {
        var req = new RegisterRequest("alice@example.com", "Password123!", null, "Smith");

        assertThat(violatedFields(req)).containsExactly("firstName");
    }

    @Test
    void blankFirstName_isInvalid() {
        var req = new RegisterRequest("alice@example.com", "Password123!", "   ", "Smith");

        assertThat(violatedFields(req)).containsExactly("firstName");
    }

    @Test
    void nullLastName_isInvalid() {
        var req = new RegisterRequest("alice@example.com", "Password123!", "Alice", null);

        assertThat(violatedFields(req)).containsExactly("lastName");
    }

    @Test
    void blankLastName_isInvalid() {
        var req = new RegisterRequest("alice@example.com", "Password123!", "Alice", "   ");

        assertThat(violatedFields(req)).containsExactly("lastName");
    }

    private static Set<String> violatedFields(RegisterRequest request) {
        Set<ConstraintViolation<RegisterRequest>> violations = validator.validate(request);

        return violations.stream()
            .map(v -> v.getPropertyPath().toString())
            .collect(Collectors.toSet());
    }
}
