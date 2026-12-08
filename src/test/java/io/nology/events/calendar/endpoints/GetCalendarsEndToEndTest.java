package io.nology.events.calendar.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.hasSize;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import io.nology.events.calendar.factory.CalendarTestFactory;
import io.nology.events.calendar.factory.CalendarTestFactoryOptions;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;

@DisplayName("GET /calendars")
public class GetCalendarsEndToEndTest extends BaseEndToEndTest {

    private final CalendarTestFactory calendarFactory;
    private final UserTestFactory userFactory;

    @Autowired
    public GetCalendarsEndToEndTest(CalendarTestFactory calendarFactory, UserTestFactory userFactory) {
        this.calendarFactory = calendarFactory;
        this.userFactory = userFactory;
    }

    @Test
    public void getAllCalendars_CalendarsInDB_ReturnsOnlyAuthenticatedUsersCalendars() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();

        this.calendarFactory.create(CalendarTestFactoryOptions.builder().name("User A Cal 1").user(userA).build());
        this.calendarFactory.create(CalendarTestFactoryOptions.builder().name("User A Cal 2").user(userA).build());
        this.calendarFactory.create(CalendarTestFactoryOptions.builder().name("User B Cal").user(userB).build());

        givenAuthenticated(userA)
            .when()
            .get("/calendars")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("$", hasSize(2))
            .body(matchesJsonSchemaInClasspath("schemas/calendar-list-schema.json"));
    }

    @Test
    public void getAllCalendars_NoCalendarsForUser_ReturnsOKAndEmptyList() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();
        this.calendarFactory.create(userB);

        givenAuthenticated(userA)
            .when()
            .get("/calendars")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("$", hasSize(0));
    }

    @Test
    public void getAllCalendars_Unauthenticated_ReturnsUnauthorized() {
        given()
            .when()
            .get("/calendars")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("error", equalTo("Unauthorized"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
