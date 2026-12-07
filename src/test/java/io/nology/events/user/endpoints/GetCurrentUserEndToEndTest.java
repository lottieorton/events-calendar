package io.nology.events.user.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.not;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;

import io.nology.events.auth.JwtProperties;
import io.nology.events.auth.JwtService;
import io.nology.events.auth.dtos.LoginRequest;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.user.UserRepository;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;
import io.nology.events.user.factory.UserTestFactoryOptions;
import io.restassured.http.ContentType;

@DisplayName("GET /users/current")
public class GetCurrentUserEndToEndTest extends BaseEndToEndTest {

    @Autowired
    private UserTestFactory userFactory;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private JwtProperties jwtProperties;

    @Test
    public void getCurrentUser_AuthenticatedWithCookieFromLogin_ReturnsOkAndUser() {
        User savedUser = this.userFactory.create(
            UserTestFactoryOptions.builder()
                .email("alice@example.com")
                .firstName("Alice")
                .lastName("Smith")
                .password("password123")
                .build()
        );

        String authCookie = given()
            .contentType(ContentType.JSON)
            .body(new LoginRequest("alice@example.com", "password123"))
            .when()
            .post("/auth/login")
            .then()
            .statusCode(HttpStatus.OK.value())
            .extract()
            .cookie("access_token");

        given()
            .cookie("access_token", authCookie)
            .when()
            .get("/users/current")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("id", equalTo(savedUser.getId().intValue()))
            .body("email", equalTo("alice@example.com"))
            .body("firstName", equalTo("Alice"))
            .body("lastName", equalTo("Smith"))
            .body("$", not(hasKey("passwordHash")))
            .body("$", not(hasKey("password")))
            .body(matchesJsonSchemaInClasspath("schemas/user-schema.json"));
    }

    @Test
    public void getCurrentUser_AuthenticatedWithBearerHeader_ReturnsOkAndUser() {
        User savedUser = this.userFactory.create(
            UserTestFactoryOptions.builder()
                .email("bob@example.com")
                .firstName("Bob")
                .lastName("Jones")
                .build()
        );
        String token = this.jwtService.generateToken(savedUser);

        given()
            .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
            .when()
            .get("/users/current")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("id", equalTo(savedUser.getId().intValue()))
            .body("email", equalTo("bob@example.com"))
            .body("firstName", equalTo("Bob"))
            .body("lastName", equalTo("Jones"))
            .body("$", not(hasKey("passwordHash")))
            .body("$", not(hasKey("password")))
            .body(matchesJsonSchemaInClasspath("schemas/user-schema.json"));
    }

    @Test
    public void getCurrentUser_Unauthenticated_ReturnsUnauthorized() {
        given()
            .when()
            .get("/users/current")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("status", equalTo(HttpStatus.UNAUTHORIZED.value()))
            .body("error", equalTo("Unauthorized"))
            .body("message", equalTo("Authentication required"))
            .body("path", equalTo("/users/current"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void getCurrentUser_MalformedCookieToken_ReturnsUnauthorized() {
        given()
            .cookie("access_token", "malformed.jwt.token")
            .when()
            .get("/users/current")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("status", equalTo(HttpStatus.UNAUTHORIZED.value()))
            .body("error", equalTo("Unauthorized"))
            .body("message", equalTo("Authentication required"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void getCurrentUser_MalformedBearerToken_ReturnsUnauthorized() {
        given()
            .header(HttpHeaders.AUTHORIZATION, "Bearer malformed.jwt.token")
            .when()
            .get("/users/current")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("status", equalTo(HttpStatus.UNAUTHORIZED.value()))
            .body("error", equalTo("Unauthorized"))
            .body("message", equalTo("Authentication required"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void getCurrentUser_ExpiredToken_ReturnsUnauthorized() {
        User savedUser = this.userFactory.create();
        JwtService expiredJwtService = new JwtService(
            new JwtProperties(
                this.jwtProperties.secret(),
                -1000L,
                this.jwtProperties.cookieName(),
                this.jwtProperties.cookieSecure()
            )
        );
        String expiredToken = expiredJwtService.generateToken(savedUser);

        given()
            .cookie("access_token", expiredToken)
            .when()
            .get("/users/current")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("status", equalTo(HttpStatus.UNAUTHORIZED.value()))
            .body("error", equalTo("Unauthorized"))
            .body("message", equalTo("Authentication required"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void getCurrentUser_ValidTokenForDeletedUser_ReturnsUnauthorized() {
        User savedUser = this.userFactory.create();
        String validToken = this.jwtService.generateToken(savedUser);
        this.userRepository.deleteById(savedUser.getId());
        this.userRepository.flush();

        given()
            .cookie("access_token", validToken)
            .when()
            .get("/users/current")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("status", equalTo(HttpStatus.UNAUTHORIZED.value()))
            .body("error", equalTo("Unauthorized"))
            .body("message", equalTo("Authentication required"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
