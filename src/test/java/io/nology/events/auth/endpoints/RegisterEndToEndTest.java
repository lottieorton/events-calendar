package io.nology.events.auth.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

import io.nology.events.auth.dtos.RegisterRequest;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.user.UserRepository;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;
import io.nology.events.user.factory.UserTestFactoryOptions;
import io.restassured.http.ContentType;
import io.restassured.response.Response;

@DisplayName("POST /auth/register")
public class RegisterEndToEndTest extends BaseEndToEndTest {

    @Autowired
    private UserTestFactory userFactory;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    public void register_ValidDto_ReturnsCreatedWithUserHttpOnlyCookieAndHashedPasswordInDb() {
        RegisterRequest data = new RegisterRequest(
            "alice@example.com",
            "Password123!",
            "Alice",
            "Smith"
        );

        Response response = given()
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/auth/register")
            .then()
            .statusCode(HttpStatus.CREATED.value())
            .header(HttpHeaders.SET_COOKIE, containsString("access_token="))
            .header(HttpHeaders.SET_COOKIE, containsString("HttpOnly"))
            .header(HttpHeaders.SET_COOKIE, containsString("Path=/"))
            .header(HttpHeaders.SET_COOKIE, containsString("SameSite=Lax"))
            .body("email", equalTo("alice@example.com"))
            .body("firstName", equalTo("Alice"))
            .body("lastName", equalTo("Smith"))
            .body("$", not(hasKey("passwordHash")))
            .body("$", not(hasKey("password")))
            .body(matchesJsonSchemaInClasspath("schemas/user-schema.json"))
            .extract()
            .response();

        Optional<User> savedUser = this.userRepository.findByEmail("alice@example.com");
        assertTrue(savedUser.isPresent());
        assertNotEquals("Password123!", savedUser.get().getPasswordHash());
        assertTrue(this.passwordEncoder.matches("Password123!", savedUser.get().getPasswordHash()));

        String authCookie = response.getCookie("access_token");
        given()
            .cookie("access_token", authCookie)
            .when()
            .get("/users/current")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("id", equalTo(savedUser.get().getId().intValue()))
            .body("email", equalTo("alice@example.com"))
            .body(matchesJsonSchemaInClasspath("schemas/user-schema.json"));

        given()
            .cookie("access_token", authCookie)
            .when()
            .get("/calendars")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("$", hasSize(1))
            .body("[0].name", equalTo("Personal"))
            .body("[0].color", equalTo("PURPLE"))
            .body(matchesJsonSchemaInClasspath("schemas/calendar-list-schema.json"));
    }

    @Test
    public void register_DuplicateEmail_ReturnsConflict() {
        this.userFactory.create(
            UserTestFactoryOptions.builder()
                .email("alice@example.com")
                .build()
        );

        RegisterRequest data = new RegisterRequest(
            "alice@example.com",
            "Password123!",
            "Alice",
            "Smith"
        );

        given()
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/auth/register")
            .then()
            .statusCode(HttpStatus.CONFLICT.value())
            .header(HttpHeaders.SET_COOKIE, nullValue())
            .body("status", equalTo(HttpStatus.CONFLICT.value()))
            .body("error", equalTo("Conflict"))
            .body("message", equalTo("An account with this email already exists"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void register_CaseInsensitiveDuplicateEmail_ReturnsConflict() {
        this.userFactory.create(
            UserTestFactoryOptions.builder()
                .email("alice@example.com")
                .build()
        );

        RegisterRequest data = new RegisterRequest(
            "ALICE@EXAMPLE.COM",
            "Password123!",
            "Alice",
            "Smith"
        );

        given()
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/auth/register")
            .then()
            .statusCode(HttpStatus.CONFLICT.value())
            .header(HttpHeaders.SET_COOKIE, nullValue())
            .body("status", equalTo(HttpStatus.CONFLICT.value()))
            .body("error", equalTo("Conflict"))
            .body("message", equalTo("An account with this email already exists"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void register_InvalidDto_ReturnsBadRequest() {
        RegisterRequest data = new RegisterRequest("not-an-email", "weak", "", "");

        given()
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/auth/register")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .header(HttpHeaders.SET_COOKIE, nullValue())
            .body("error", equalTo("Bad Request"))
            .body("details", hasKey("email"))
            .body("details", hasKey("password"))
            .body("details", hasKey("firstName"))
            .body("details", hasKey("lastName"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void register_NoBody_ReturnsBadRequest() {
        given()
            .contentType(ContentType.JSON)
            .when()
            .post("/auth/register")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .header(HttpHeaders.SET_COOKIE, nullValue())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
