package io.nology.events.calendar.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.hasSize;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import io.nology.events.calendar.dtos.CreateCalendarRequest;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;
import io.restassured.http.ContentType;

@DisplayName("POST /calendars")
public class CreateCalendarEndToEndTest extends BaseEndToEndTest {

    private final UserTestFactory userFactory;

    @Autowired
    public CreateCalendarEndToEndTest(UserTestFactory userFactory) {
        this.userFactory = userFactory;
    }

    @Test
    public void createCalendar_ValidDto_ReturnsCreatedAndScopesToAuthenticatedUser() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();

        String data = """
            {
                "name": "New calendar",
                "color": "BLUE"
            }""";

        givenAuthenticated(userA)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/calendars")
            .then()
            .statusCode(HttpStatus.CREATED.value())
            .body("name", equalTo("New calendar"))
            .body("color", equalTo("BLUE"))
            .body(matchesJsonSchemaInClasspath("schemas/calendar-schema.json"));

        givenAuthenticated(userA)
            .when()
            .get("/calendars")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("$", hasSize(1))
            .body("[0].name", equalTo("New calendar"));

        givenAuthenticated(userB)
            .when()
            .get("/calendars")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("$", hasSize(0));
    }

    @Test
    public void createCalendar_CaseInsensitiveCalendarColor_ReturnsCreatedAndCalendar() {
        User user = this.userFactory.create();
        String data = """
            {
                "name": "New calendar",
                "color": "pUrPlE"
            }""";

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/calendars")
            .then()
            .statusCode(HttpStatus.CREATED.value())
            .body("name", equalTo("New calendar"))
            .body("color", equalTo("PURPLE"))
            .body(matchesJsonSchemaInClasspath("schemas/calendar-schema.json"));
    }

    @Test
    public void createCalendar_InvalidDto_ReturnsBadRequest() {
        User user = this.userFactory.create();
        CreateCalendarRequest data = new CreateCalendarRequest("", null);

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/calendars")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void createCalendar_NoBody_ReturnsBadRequest() {
        User user = this.userFactory.create();

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .when()
            .post("/calendars")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void createCalendar_Unauthenticated_ReturnsUnauthorized() {
        String data = """
            {
                "name": "New calendar",
                "color": "BLUE"
            }""";

        given()
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/calendars")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("error", equalTo("Unauthorized"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
