package io.nology.events.event.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.equalTo;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Instant;

import org.junit.jupiter.api.Test;
import org.openapitools.jackson.nullable.JsonNullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.factory.CalendarTestFactory;
import io.nology.events.calendar.factory.CalendarTestFactoryOptions;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.event.EventRepository;
import io.nology.events.event.dtos.UpdateEventRequest;
import io.nology.events.event.entities.Event;
import io.nology.events.event.factory.EventTestFactory;
import io.nology.events.event.factory.EventTestFactoryOptions;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;
import io.restassured.http.ContentType;

public class PatchEventsIdEndToEndTest extends BaseEndToEndTest {
    private final EventTestFactory factory;
    private final CalendarTestFactory calendarFactory;
    private final UserTestFactory userFactory;
    private final EventRepository eventRepository;

    @Autowired
    public PatchEventsIdEndToEndTest(
        EventTestFactory factory,
        CalendarTestFactory calendarFactory,
        UserTestFactory userFactory,
        EventRepository eventRepository
    ) {
        this.factory = factory;
        this.calendarFactory = calendarFactory;
        this.userFactory = userFactory;
        this.eventRepository = eventRepository;
    }

    @Test
    public void updateById_ValidDtoAndEventBelongsToUser_ReturnsOKAndUpdatedEvent() {
        User user = this.userFactory.create();
        Calendar initialCalendar = this.calendarFactory.create(user);
        Calendar newCalendar = this.calendarFactory.create(
            CalendarTestFactoryOptions.builder().name("New calendar").user(user).build()
        );
        Event event = this.factory.create(EventTestFactoryOptions.builder().calendar(initialCalendar).build());
        UpdateEventRequest data = new UpdateEventRequest(
            JsonNullable.of("Updated"),
            JsonNullable.of("New description"),
            JsonNullable.of(newCalendar.getId()),
            JsonNullable.of(Instant.parse("2026-11-25T15:00:00Z")),
            JsonNullable.of(Instant.parse("2026-11-25T20:00:00Z")),
            JsonNullable.of(true)
        );

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/events/" + event.getId())
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("title", equalTo("Updated"))
            .body("description", equalTo("New description"))
            .body("calendar.id", equalTo(newCalendar.getId().intValue()))
            .body("startAt", equalTo("2026-11-25T15:00:00Z"))
            .body("endAt", equalTo("2026-11-25T20:00:00Z"))
            .body("isAllDay", equalTo(true))
            .body(matchesJsonSchemaInClasspath("schemas/event-schema.json"));
    }

    @Test
    public void updateById_EventNotInDB_ReturnsNotFound() {
        User user = this.userFactory.create();
        UpdateEventRequest data = new UpdateEventRequest(null, null, null, null, null, null);

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/events/1")
            .then()
            .statusCode(HttpStatus.NOT_FOUND.value())
            .body("error", equalTo("Not Found"))
            .body("message", equalTo("Could not find event with id 1"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateById_EventBelongsToAnotherUser_ReturnsNotFoundAndDoesNotModify() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();
        Calendar userBCalendar = this.calendarFactory.create(userB);
        Event userBEvent = this.factory.create(
            EventTestFactoryOptions.builder().title("Original Title").calendar(userBCalendar).build()
        );
        UpdateEventRequest data = new UpdateEventRequest(JsonNullable.of("Hacked"), null, null, null, null, null);

        givenAuthenticated(userA)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/events/" + userBEvent.getId())
            .then()
            .statusCode(HttpStatus.NOT_FOUND.value())
            .body("error", equalTo("Not Found"))
            .body("message", equalTo("Could not find event with id " + userBEvent.getId()))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));

        Event reloaded = this.eventRepository.findById(userBEvent.getId()).orElseThrow();
        assertEquals("Original Title", reloaded.getTitle());
    }

    @Test
    public void updateById_ReassignToAnotherUsersCalendar_ReturnsUnprocessableContentAndKeepsOriginalCalendar() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();
        Calendar userACalendar = this.calendarFactory.create(userA);
        Calendar userBCalendar = this.calendarFactory.create(userB);
        Event userAEvent = this.factory.create(EventTestFactoryOptions.builder().calendar(userACalendar).build());

        UpdateEventRequest data = new UpdateEventRequest(
            null,
            null,
            JsonNullable.of(userBCalendar.getId()),
            null,
            null,
            null
        );

        givenAuthenticated(userA)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/events/" + userAEvent.getId())
            .then()
            .statusCode(HttpStatus.UNPROCESSABLE_CONTENT.value())
            .body("error", equalTo("Unprocessable Content"))
            .body("message", equalTo("No calendar with id " + userBCalendar.getId()))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));

        Event reloaded = this.eventRepository.findByIdAndCalendarUserId(userAEvent.getId(), userA.getId()).orElseThrow();
        assertEquals(userACalendar.getId(), reloaded.getCalendar().getId());
    }

    @Test
    public void updateById_InvalidDto_ReturnsBadRequest() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(user);
        Event event = this.factory.create(EventTestFactoryOptions.builder().calendar(calendar).build());
        UpdateEventRequest data = new UpdateEventRequest(JsonNullable.of(""), null, null, null, null, null);

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/events/" + event.getId())
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body("details.title[0]", equalTo("Title cannot be empty"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateById_InvalidIdType_ReturnsBadRequest() {
        User user = this.userFactory.create();
        UpdateEventRequest data = new UpdateEventRequest(null, null, null, null, null, null);

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/events/a")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateById_NoBody_ReturnsBadRequest() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(user);
        Event event = this.factory.create(EventTestFactoryOptions.builder().calendar(calendar).build());

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .when()
            .patch("/events/" + event.getId())
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateById_InvalidNewDateRange_ReturnsUnprocessableContent() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(user);
        Event event = this.factory.create(EventTestFactoryOptions.builder().calendar(calendar).build());
        UpdateEventRequest data = new UpdateEventRequest(
            null,
            null,
            null,
            JsonNullable.of(Instant.parse("2026-11-25T15:00:00Z")),
            JsonNullable.of(Instant.parse("2026-11-25T10:00:00Z")),
            null
        );

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/events/" + event.getId())
            .then()
            .statusCode(HttpStatus.UNPROCESSABLE_CONTENT.value())
            .body("error", equalTo("Unprocessable Content"))
            .body("message", equalTo("End At date and time must be after Start At date and time"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateById_InvalidNewStartDate_ReturnsUnprocessableContent() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(user);
        Event event = this.factory.create(
            EventTestFactoryOptions.builder().calendar(calendar).endAt(Instant.parse("2026-11-01T13:00:00Z")).build()
        );
        UpdateEventRequest data = new UpdateEventRequest(
            null,
            null,
            null,
            JsonNullable.of(Instant.parse("2026-11-25T15:00:00Z")),
            null,
            null
        );

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/events/" + event.getId())
            .then()
            .statusCode(HttpStatus.UNPROCESSABLE_CONTENT.value())
            .body("error", equalTo("Unprocessable Content"))
            .body("message", equalTo("End At date and time must be after Start At date and time"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateById_InvalidNewEndDate_ReturnsUnprocessableContent() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(user);
        Event event = this.factory.create(
            EventTestFactoryOptions.builder().calendar(calendar).startAt(Instant.parse("2026-11-25T13:00:00Z")).build()
        );
        UpdateEventRequest data = new UpdateEventRequest(
            null,
            null,
            null,
            null,
            JsonNullable.of(Instant.parse("2026-11-01T15:00:00Z")),
            null
        );

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/events/" + event.getId())
            .then()
            .statusCode(HttpStatus.UNPROCESSABLE_CONTENT.value())
            .body("error", equalTo("Unprocessable Content"))
            .body("message", equalTo("End At date and time must be after Start At date and time"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateById_CalendarNotInDB_ReturnsUnprocessableContent() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(user);
        Event event = this.factory.create(EventTestFactoryOptions.builder().calendar(calendar).build());
        UpdateEventRequest data = new UpdateEventRequest(null, null, JsonNullable.of(999L), null, null, null);

        givenAuthenticated(user)
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/events/" + event.getId())
            .then()
            .statusCode(HttpStatus.UNPROCESSABLE_CONTENT.value())
            .body("error", equalTo("Unprocessable Content"))
            .body("message", equalTo("No calendar with id 999"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void updateById_Unauthenticated_ReturnsUnauthorized() {
        UpdateEventRequest data = new UpdateEventRequest(JsonNullable.of("Updated"), null, null, null, null, null);

        given()
            .contentType(ContentType.JSON)
            .body(data)
            .when()
            .patch("/events/1")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("error", equalTo("Unauthorized"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
