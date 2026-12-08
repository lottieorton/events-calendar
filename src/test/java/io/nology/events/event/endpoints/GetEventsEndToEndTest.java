package io.nology.events.event.endpoints;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.hasSize;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.factory.CalendarTestFactory;
import io.nology.events.calendar.factory.CalendarTestFactoryOptions;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.event.entities.Event;
import io.nology.events.event.factory.EventTestFactory;
import io.nology.events.event.factory.EventTestFactoryOptions;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;

@DisplayName("GET /events")
public class GetEventsEndToEndTest extends BaseEndToEndTest {
    private final EventTestFactory factory;
    private final CalendarTestFactory calendarFactory;
    private final UserTestFactory userFactory;

    @Autowired
    public GetEventsEndToEndTest(
        EventTestFactory factory,
        CalendarTestFactory calendarFactory,
        UserTestFactory userFactory
    ) {
        this.factory = factory;
        this.calendarFactory = calendarFactory;
        this.userFactory = userFactory;
    }

    @Test
    public void getAllEvents_EventsInDB_ReturnsOnlyAuthenticatedUsersEvents() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();

        Calendar userACalendar = this.calendarFactory.create(
            CalendarTestFactoryOptions.builder().name("Example").user(userA).build()
        );
        Calendar userBCalendar = this.calendarFactory.create(
            CalendarTestFactoryOptions.builder().name("Other User").user(userB).build()
        );

        List<Event> userAEvents = this.factory.create(
            EventTestFactoryOptions.builder().title("Test title").calendar(userACalendar).build(),
            3
        );
        this.factory.create(
            EventTestFactoryOptions.builder().title("User B Event").calendar(userBCalendar).build(),
            2
        );

        givenAuthenticated(userA)
            .when()
            .get("/events")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("$", hasSize(3))
            .body("title[0]", equalTo(userAEvents.get(0).getTitle()))
            .body("calendar.name[0]", equalTo(userACalendar.getName()))
            .body(matchesJsonSchemaInClasspath("schemas/event-list-schema.json"));
    }

    @Test
    public void getAllEvents_NoEventsForUser_ReturnsOKAndEmptyList() {
        User userA = this.userFactory.create();
        User userB = this.userFactory.create();
        Calendar userBCalendar = this.calendarFactory.create(userB);
        this.factory.create(EventTestFactoryOptions.builder().calendar(userBCalendar).build());

        givenAuthenticated(userA)
            .when()
            .get("/events")
            .then()
            .statusCode(HttpStatus.OK.value())
            .body("$", hasSize(0));
    }

    @Test
    public void getAllEvents_Unauthenticated_ReturnsUnauthorized() {
        given()
            .when()
            .get("/events")
            .then()
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .body("error", equalTo("Unauthorized"))
            .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
