package io.nology.events.calendar.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.equalTo;
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import io.nology.events.calendar.CalendarRepository;
import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.entities.CalendarColor;
import io.nology.events.calendar.factory.CalendarTestFactory;
import io.nology.events.calendar.factory.CalendarTestFactoryOptions;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;
import io.restassured.http.ContentType;

@DisplayName("PATCH /calendars")
public class PatchCalendarIdEndToEndTest extends BaseEndToEndTest {
    private final CalendarTestFactory calendarFactory;
    private final UserTestFactory userFactory;
    private final CalendarRepository calendarRepository;

    @Autowired
    public PatchCalendarIdEndToEndTest(
        CalendarTestFactory calendarFactory,
        UserTestFactory userFactory,
        CalendarRepository calendarRepository
    ) {
        this.calendarFactory = calendarFactory;
        this.userFactory = userFactory;
        this.calendarRepository = calendarRepository;
    }

    @Test
    public void updateCalendarById_CalendarBelongsToUser_ReturnsOKAndUpdatedCalendar() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(
            CalendarTestFactoryOptions.builder().name("Old calendar").color(CalendarColor.PINK).user(user).build()
        );
        var data = """
            {
                "name": "Holidays",
                "color": "PURPLE"
            }""";

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/calendars/" + calendar.getId())
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("name", equalTo("Holidays"))
            .body("color", equalTo("PURPLE"))
            .body(matchesJsonSchemaInClasspath("schemas/calendar-schema.json"));
    }

    @Test
    public void updateCalendarById_CalendarInDBAndPartialUpdate_ReturnsOKAndUpdatedCalendar() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(
            CalendarTestFactoryOptions.builder().name("Old calendar").color(CalendarColor.PINK).user(user).build()
        );
        var data = """
            {
                "name": "Holidays"
            }""";

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/calendars/" + calendar.getId())
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("name", equalTo("Holidays"))
            .body("color", equalTo("PINK"))
            .body(matchesJsonSchemaInClasspath("schemas/calendar-schema.json"));
    }

    @Test
    public void updateCalendarById_CalendarNotInDB_ReturnsNotFound() {
        User user = this.userFactory.create();
        var data = """
            {
                "name": "Holidays",
                "color": "PURPLE"
            }""";

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/calendars/1")
            .then()
            .statusCode(HttpStatus.NOT_FOUND.value())
            .body("error", equalTo("Not Found"))
            .body("message", equalTo("Could not find calendar with id 1"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateCalendarById_CalendarBelongsToAnotherUser_ReturnsNotFoundAndDoesNotModify() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();
        Calendar userBCalendar = this.calendarFactory.create(
            CalendarTestFactoryOptions.builder().name("User B Cal").color(CalendarColor.GREEN).user(userB).build()
        );
        var data = """
            {
                "name": "Hacked",
                "color": "PURPLE"
            }""";

        givenAuthenticated(userA)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/calendars/" + userBCalendar.getId())
            .then()
            .statusCode(HttpStatus.NOT_FOUND.value())
            .body("error", equalTo("Not Found"))
            .body("message", equalTo("Could not find calendar with id " + userBCalendar.getId()))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));

        Calendar reloaded = this.calendarRepository.findById(userBCalendar.getId()).orElseThrow();
        assertEquals("User B Cal", reloaded.getName());
        assertEquals(CalendarColor.GREEN, reloaded.getColor());
    }

    @Test
    public void updateCalendarById_InvalidDTO_ReturnsBadRequest() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(
            CalendarTestFactoryOptions.builder().name("Old calendar").color(CalendarColor.PINK).user(user).build()
        );
        var data = """
            {
                "name": "",
                "color": "Happy"
            }""";

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/calendars/" + calendar.getId())
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateCalendarById_NoBody_ReturnsBadRequest() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(
            CalendarTestFactoryOptions.builder().name("Old calendar").color(CalendarColor.PINK).user(user).build()
        );

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .when()
            .patch("/calendars/" + calendar.getId())
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateCalendarById_InvalidIdType_ReturnsBadRequest() {
        User user = this.userFactory.create();
        var data = """
            {
                "name": "",
                "color": "Happy"
            }""";

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/calendars/a")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateCalendarById_Unauthenticated_ReturnsUnauthorized() {
        var data = """
            {
                "name": "Holidays"
            }""";

        given()
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/calendars/1")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("error", equalTo("Unauthorized"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
