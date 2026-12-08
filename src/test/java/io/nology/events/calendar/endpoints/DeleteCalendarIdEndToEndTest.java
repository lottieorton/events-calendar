package io.nology.events.calendar.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.equalTo;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import io.nology.events.calendar.CalendarRepository;
import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.factory.CalendarTestFactory;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.event.factory.EventTestFactory;
import io.nology.events.event.factory.EventTestFactoryOptions;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;

public class DeleteCalendarIdEndToEndTest extends BaseEndToEndTest {
    private final CalendarTestFactory calendarFactory;
    private final EventTestFactory eventFactory;
    private final UserTestFactory userFactory;
    private final CalendarRepository calendarRepository;

    @Autowired
    public DeleteCalendarIdEndToEndTest(
        CalendarTestFactory calendarFactory,
        EventTestFactory eventFactory,
        UserTestFactory userFactory,
        CalendarRepository calendarRepository
    ) {
        this.calendarFactory = calendarFactory;
        this.eventFactory = eventFactory;
        this.userFactory = userFactory;
        this.calendarRepository = calendarRepository;
    }

    @Test
    public void deleteCalendarById_CalendarBelongsToUser_ReturnsNoContent() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(user);

        givenAuthenticated(user)
            .when()
            .delete("/calendars/" + calendar.getId())
            .then()
            .statusCode(HttpStatus.NO_CONTENT.value());
    }

    @Test
    public void deleteCalendarById_CalendarNotInDB_ReturnsNotFound() {
        User user = this.userFactory.create();

        givenAuthenticated(user)
            .when()
            .delete("/calendars/1")
            .then()
            .statusCode(HttpStatus.NOT_FOUND.value())
            .body("error", equalTo("Not Found"))
            .body("message", equalTo("Could not find calendar with id 1"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void deleteCalendarById_CalendarBelongsToAnotherUser_ReturnsNotFoundAndDoesNotDelete() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();
        Calendar userBCalendar = this.calendarFactory.create(userB);

        givenAuthenticated(userA)
            .when()
            .delete("/calendars/" + userBCalendar.getId())
            .then()
            .statusCode(HttpStatus.NOT_FOUND.value())
            .body("error", equalTo("Not Found"))
            .body("message", equalTo("Could not find calendar with id " + userBCalendar.getId()))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));

        assertTrue(this.calendarRepository.existsById(userBCalendar.getId()));
    }

    @Test
    public void deleteCalendarById_OtherUsersCalendarWithEvents_ReturnsNotFoundWithoutLeakingEvents() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();
        Calendar userBCalendar = this.calendarFactory.create(userB);
        this.eventFactory.create(EventTestFactoryOptions.builder().calendar(userBCalendar).build());

        givenAuthenticated(userA)
            .when()
            .delete("/calendars/" + userBCalendar.getId())
            .then()
            .statusCode(HttpStatus.NOT_FOUND.value())
            .body("error", equalTo("Not Found"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));

        assertTrue(this.calendarRepository.existsById(userBCalendar.getId()));
    }

    @Test
    public void deleteCalendarById_CalendarHasAssociatedEvents_ReturnsUnprocessableContent() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(user);
        this.eventFactory.create(EventTestFactoryOptions.builder().calendar(calendar).build());

        givenAuthenticated(user)
            .when()
            .delete("/calendars/" + calendar.getId())
            .then()
            .statusCode(HttpStatus.UNPROCESSABLE_CONTENT.value())
            .body("error", equalTo("Unprocessable Content"))
            .body("message", equalTo("Cannot delete this calendar as has associated events"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void deleteCalendarById_InvalidIdType_ReturnsBadRequest() {
        User user = this.userFactory.create();

        givenAuthenticated(user)
            .when()
            .delete("/calendars/a")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void deleteCalendarById_Unauthenticated_ReturnsUnauthorized() {
        given()
            .when()
            .delete("/calendars/1")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("error", equalTo("Unauthorized"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
