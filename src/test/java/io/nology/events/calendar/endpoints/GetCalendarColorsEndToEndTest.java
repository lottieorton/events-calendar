package io.nology.events.calendar.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.hasSize;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import io.nology.events.calendar.entities.CalendarColor;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;

public class GetCalendarColorsEndToEndTest extends BaseEndToEndTest {

    private final UserTestFactory userFactory;

    @Autowired
    public GetCalendarColorsEndToEndTest(UserTestFactory userFactory) {
        this.userFactory = userFactory;
    }

    @Test
    public void getAllCalendarColors_Authenticated_ReturnsOKAndListOfCalendarColors() {
        User user = this.userFactory.create();

        givenAuthenticated(user)
            .when()
            .get("/calendars/colors")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("$", hasSize(CalendarColor.values().length))
            .body("[0]", equalTo("PURPLE"));
    }

    @Test
    public void getAllCalendarColors_Unauthenticated_ReturnsUnauthorized() {
        given()
            .when()
            .get("/calendars/colors")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("error", equalTo("Unauthorized"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
