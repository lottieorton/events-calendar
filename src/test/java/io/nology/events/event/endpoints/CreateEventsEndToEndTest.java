package io.nology.events.event.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.equalTo;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Instant;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.factory.CalendarTestFactory;
import io.nology.events.calendar.factory.CalendarTestFactoryOptions;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.event.EventRepository;
import io.nology.events.event.dtos.CreateEventRequest;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;
import io.restassured.http.ContentType;

@DisplayName("POST /events")
public class CreateEventsEndToEndTest extends BaseEndToEndTest {
    private final CalendarTestFactory calendarFactory;
    private final UserTestFactory userFactory;
    private final EventRepository eventRepository;

    @Autowired
    public CreateEventsEndToEndTest(
        CalendarTestFactory calendarFactory,
        UserTestFactory userFactory,
        EventRepository eventRepository
    ) {
        this.calendarFactory = calendarFactory;
        this.userFactory = userFactory;
        this.eventRepository = eventRepository;
    }

    @Test
    public void create_ValidDto_ReturnsCreatedAndCreatedEvent() {
        User user = this.userFactory.create();
        Calendar testCalendar = this.calendarFactory.create(
            CalendarTestFactoryOptions.builder().name("Example").user(user).build()
        );
        CreateEventRequest data = new CreateEventRequest(
            "Test",
            "Test description",
            testCalendar.getId(),
            Instant.parse("2026-11-19T18:00:00Z"),
            Instant.parse("2026-11-19T19:00:00Z"),
            false
        );

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/events")
            .then()
            .statusCode(HttpStatus.CREATED.value())
            .body("title", equalTo("Test"))
            .body("description", equalTo("Test description"))
            .body("calendar.id", equalTo(testCalendar.getId().intValue()))
            .body("startAt", equalTo("2026-11-19T18:00:00Z"))
            .body("endAt", equalTo("2026-11-19T19:00:00Z"))
            .body("isAllDay", equalTo(false))
            .body(matchesJsonSchemaInClasspath("schemas/event-schema.json"));
    }

    @Test
    public void create_InvalidDto_ReturnsBadRequest() {
        User user = this.userFactory.create();
        CreateEventRequest data = new CreateEventRequest(
            null,
            null,
            null,
            Instant.parse("2026-11-19T18:00:00Z"),
            Instant.parse("2026-11-19T19:00:00Z"),
            false
        );

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/events")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body("details.title[0]", equalTo("Title cannot be empty"))
            .body("details.calendarId[0]", equalTo("Calendar cannot be empty"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void create_NoBody_ReturnsBadRequest() {
        User user = this.userFactory.create();

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .when()
            .post("/events")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void create_CalendarNotInDb_ReturnsUnprocessableContent() {
        User user = this.userFactory.create();
        CreateEventRequest data = new CreateEventRequest(
            "Test",
            "Test description",
            1L,
            Instant.parse("2026-11-19T18:00:00Z"),
            Instant.parse("2026-11-19T19:00:00Z"),
            false
        );

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/events")
            .then()
            .statusCode(HttpStatus.UNPROCESSABLE_CONTENT.value())
            .body("error", equalTo("Unprocessable Content"))
            .body("message", equalTo("No calendar with id 1"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void create_CalendarBelongsToAnotherUser_ReturnsUnprocessableContentAndDoesNotCreate() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();
        Calendar userBCalendar = this.calendarFactory.create(userB);

        CreateEventRequest data = new CreateEventRequest(
            "Unauthorized Event",
            "Trying to add to User B's calendar",
            userBCalendar.getId(),
            Instant.parse("2026-11-19T18:00:00Z"),
            Instant.parse("2026-11-19T19:00:00Z"),
            false
        );

        givenAuthenticated(userA)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/events")
            .then()
            .statusCode(HttpStatus.UNPROCESSABLE_CONTENT.value())
            .body("error", equalTo("Unprocessable Content"))
            .body("message", equalTo("No calendar with id " + userBCalendar.getId()))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));

        assertEquals(0, this.eventRepository.count());
    }

    @Test
    public void create_InvalidDateRange_ReturnsUnprocessableContent() {
        User user = this.userFactory.create();
        Calendar testCalendar = this.calendarFactory.create(
            CalendarTestFactoryOptions.builder().name("Example").user(user).build()
        );
        CreateEventRequest data = new CreateEventRequest(
            "Test",
            "Test description",
            testCalendar.getId(),
            Instant.parse("2026-11-19T18:00:00Z"),
            Instant.parse("2026-11-19T17:00:00Z"),
            false
        );

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/events")
            .then()
            .statusCode(HttpStatus.UNPROCESSABLE_CONTENT.value())
            .body("error", equalTo("Unprocessable Content"))
            .body("message", equalTo("End At date and time must be after Start At date and time"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void create_Unauthenticated_ReturnsUnauthorized() {
        CreateEventRequest data = new CreateEventRequest(
            "Test",
            "Test description",
            1L,
            Instant.parse("2026-11-19T18:00:00Z"),
            Instant.parse("2026-11-19T19:00:00Z"),
            false
        );

        given()
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .post("/events")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("error", equalTo("Unauthorized"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
