package io.nology.events.auth.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;

import io.nology.events.auth.JwtService;
import io.nology.events.auth.dtos.LoginRequest;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;
import io.nology.events.user.factory.UserTestFactoryOptions;
import io.restassured.http.ContentType;
import io.restassured.response.Response;

@DisplayName("POST /auth/login")
public class LoginEndToEndTest extends BaseEndToEndTest {

    @Autowired
    private UserTestFactory userFactory;

    @Autowired
    private JwtService jwtService;

    @Test
    public void login_ValidCredentials_ReturnsOkWithUserAndHttpOnlyCookie() {
        User savedUser = this.userFactory.create(
            UserTestFactoryOptions.builder()
                .email("alice@example.com")
                .firstName("Alice")
                .lastName("Smith")
                .password("password123")
                .build()
        );

        LoginRequest body = new LoginRequest("alice@example.com", "password123");

        Response response = given()
            .contentType(ContentType.JSON)
            .body(body)
            .when()
            .post("/auth/login")
            .then()
            .statusCode(HttpStatus.OK.value())
            .header(HttpHeaders.SET_COOKIE, containsString("access_token="))
            .header(HttpHeaders.SET_COOKIE, containsString("HttpOnly"))
            .header(HttpHeaders.SET_COOKIE, containsString("Path=/"))
            .header(HttpHeaders.SET_COOKIE, containsString("SameSite=Lax"))
            .body("id", equalTo(savedUser.getId().intValue()))
            .body("email", equalTo("alice@example.com"))
            .body("firstName", equalTo("Alice"))
            .body("lastName", equalTo("Smith"))
            .body("$", not(hasKey("passwordHash")))
            .body("$", not(hasKey("password")))
            .body(matchesJsonSchemaInClasspath("schemas/user-schema.json"))
            .extract()
            .response();

        String token = response.getCookie("access_token");
        Optional<Long> extractedUserId = this.jwtService.extractUserId(token);
        assertTrue(extractedUserId.isPresent());
        assertEquals(savedUser.getId(), extractedUserId.get());
    }

    @Test
    public void login_CaseInsensitiveEmail_ReturnsOk() {
        this.userFactory.create(
            UserTestFactoryOptions.builder()
                .email("alice@example.com")
                .password("password123")
                .build()
        );

        LoginRequest body = new LoginRequest("ALICE@EXAMPLE.COM", "password123");

        given()
            .contentType(ContentType.JSON)
            .body(body)
            .when()
            .post("/auth/login")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("email", equalTo("alice@example.com"))
            .body(matchesJsonSchemaInClasspath("schemas/user-schema.json"));
    }

    @Test
    public void login_WrongPassword_ReturnsUnauthorizedWithoutCookie() {
        this.userFactory.create(
            UserTestFactoryOptions.builder()
                .email("alice@example.com")
                .password("password123")
                .build()
        );

        LoginRequest body = new LoginRequest("alice@example.com", "wrong-password");

        given()
            .contentType(ContentType.JSON)
            .body(body)
            .when()
            .post("/auth/login")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .header(HttpHeaders.SET_COOKIE, nullValue())
            .body("status", equalTo(HttpStatus.UNAUTHORIZED.value()))
            .body("error", equalTo("Unauthorized"))
            .body("message", equalTo("Invalid email or password"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void login_NonExistentEmail_ReturnsSameUnauthorizedWithoutCookie() {
        LoginRequest body = new LoginRequest("nonexistent@example.com", "password123");

        given()
            .contentType(ContentType.JSON)
            .body(body)
            .when()
            .post("/auth/login")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .header(HttpHeaders.SET_COOKIE, nullValue())
            .body("status", equalTo(HttpStatus.UNAUTHORIZED.value()))
            .body("error", equalTo("Unauthorized"))
            .body("message", equalTo("Invalid email or password"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void login_MissingFields_ReturnsBadRequest() {
        LoginRequest body = new LoginRequest("", "");

        given()
            .contentType(ContentType.JSON)
            .body(body)
            .when()
            .post("/auth/login")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body("details", hasKey("email"))
            .body("details", hasKey("password"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void login_InvalidEmailFormat_ReturnsBadRequest() {
        LoginRequest body = new LoginRequest("not-an-email", "password123");

        given()
            .contentType(ContentType.JSON)
            .body(body)
            .when()
            .post("/auth/login")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body("details", hasKey("email"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void login_NoBody_ReturnsBadRequest() {
        given()
            .contentType(ContentType.JSON)
            .when()
            .post("/auth/login")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
