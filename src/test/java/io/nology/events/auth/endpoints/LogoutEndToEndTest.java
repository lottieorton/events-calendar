package io.nology.events.auth.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.equalTo;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;

import io.nology.events.auth.dtos.LoginRequest;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;
import io.nology.events.user.factory.UserTestFactoryOptions;
import io.restassured.http.ContentType;
import io.restassured.response.Response;

@DisplayName("POST /auth/logout")
public class LogoutEndToEndTest extends BaseEndToEndTest {

    @Autowired
    private UserTestFactory userFactory;

    @Test
    public void logout_AfterLogin_ReturnsNoContentClearsCookieAndInvalidatesSubsequentCookieAccess() {
        User savedUser = this.userFactory.create(
            UserTestFactoryOptions.builder()
                .email("alice@example.com")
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
            .body("id", equalTo(savedUser.getId().intValue()));

        Response logoutResponse = given()
            .cookie("access_token", authCookie)
            .when()
            .post("/auth/logout")
            .then()
            .statusCode(HttpStatus.NO_CONTENT.value())
            .header(HttpHeaders.SET_COOKIE, containsString("access_token=;"))
            .header(HttpHeaders.SET_COOKIE, containsString("Max-Age=0"))
            .header(HttpHeaders.SET_COOKIE, containsString("HttpOnly"))
            .header(HttpHeaders.SET_COOKIE, containsString("Path=/"))
            .header(HttpHeaders.SET_COOKIE, containsString("SameSite=Lax"))
            .extract()
            .response();

        String clearedCookieValue = logoutResponse.getCookie("access_token");

        given()
            .cookie("access_token", clearedCookieValue)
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
    public void logout_WhenUnauthenticated_ReturnsNoContentWithClearCookie() {
        given()
            .when()
            .post("/auth/logout")
            .then()
            .statusCode(HttpStatus.NO_CONTENT.value())
            .header(HttpHeaders.SET_COOKIE, containsString("access_token=;"))
            .header(HttpHeaders.SET_COOKIE, containsString("Max-Age=0"))
            .header(HttpHeaders.SET_COOKIE, containsString("HttpOnly"))
            .header(HttpHeaders.SET_COOKIE, containsString("Path=/"))
            .header(HttpHeaders.SET_COOKIE, containsString("SameSite=Lax"));
    }
}
