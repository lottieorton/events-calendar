package io.nology.events.event.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.equalTo;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.factory.CalendarTestFactory;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.event.EventRepository;
import io.nology.events.event.entities.Event;
import io.nology.events.event.factory.EventTestFactory;
import io.nology.events.event.factory.EventTestFactoryOptions;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;

public class DeleteEventsIdEndToEndTest extends BaseEndToEndTest {
    private final EventTestFactory factory;
    private final CalendarTestFactory calendarFactory;
    private final UserTestFactory userFactory;
    private final EventRepository eventRepository;

    @Autowired
    public DeleteEventsIdEndToEndTest(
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
    public void deleteById_EventBelongsToUser_ReturnsNoContent() {
        User user = this.userFactory.create();
        Calendar calendar = this.calendarFactory.create(user);
        Event event = this.factory.create(EventTestFactoryOptions.builder().calendar(calendar).build());

        givenAuthenticated(user)
            .when()
            .delete("/events/" + event.getId())
            .then()
            .statusCode(HttpStatus.NO_CONTENT.value());
    }

    @Test
    public void deleteById_IdNotInDB_ReturnsNotFound() {
        User user = this.userFactory.create();

        givenAuthenticated(user)
            .when()
            .delete("/events/1")
            .then()
            .statusCode(HttpStatus.NOT_FOUND.value())
            .body("error", equalTo("Not Found"))
            .body("message", equalTo("Could not find event with id 1"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void deleteById_EventBelongsToAnotherUser_ReturnsNotFoundAndDoesNotDelete() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();
        Calendar userBCalendar = this.calendarFactory.create(userB);
        Event userBEvent = this.factory.create(EventTestFactoryOptions.builder().calendar(userBCalendar).build());

        givenAuthenticated(userA)
            .when()
            .delete("/events/" + userBEvent.getId())
            .then()
            .statusCode(HttpStatus.NOT_FOUND.value())
            .body("error", equalTo("Not Found"))
            .body("message", equalTo("Could not find event with id " + userBEvent.getId()))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));

        assertTrue(this.eventRepository.existsById(userBEvent.getId()));
    }

    @Test
    public void deleteById_InvalidIdType_ReturnsBadRequest() {
        User user = this.userFactory.create();

        givenAuthenticated(user)
            .when()
            .delete("/events/a")
            .then()
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .body("error", equalTo("Bad Request"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void deleteById_Unauthenticated_ReturnsUnauthorized() {
        given()
            .when()
            .delete("/events/1")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("error", equalTo("Unauthorized"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
