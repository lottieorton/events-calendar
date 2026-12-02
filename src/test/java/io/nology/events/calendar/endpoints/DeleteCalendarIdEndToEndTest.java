package io.nology.events.calendar.endpoints;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;

import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.factory.CalendarTestFactory;
import io.nology.events.config.BaseEndToEndTest;
import io.nology.events.event.factory.EventTestFactory;
import io.nology.events.event.factory.EventTestFactoryOptions;

public class DeleteCalendarIdEndToEndTest extends BaseEndToEndTest {
    private final CalendarTestFactory calendarFactory;
    private final EventTestFactory eventFactory;

    @Autowired
    public DeleteCalendarIdEndToEndTest(CalendarTestFactory calendarFactory, EventTestFactory eventFactory) {
        this.calendarFactory = calendarFactory;
        this.eventFactory = eventFactory;
    }

    @Test
    public void deleteCalendarById_CalendarInDB_ReturnsNoContent() {
        Calendar calendar = calendarFactory.create();

        given().when().delete("/calendars/" + calendar.getId())
        .then().statusCode(HttpStatus.NO_CONTENT.value());
    }

    @Test
    public void deleteCalendarById_CalendarNotInDB_ReturnsNotFound() {
        given().when().delete("/calendars/1")
        .then().statusCode(HttpStatus.NOT_FOUND.value())
        .body("error", equalTo("Not Found"))
        .body("message", equalTo("Could not find calendar with id 1"))
        .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void deleteCalendarById_CalendarHasAssociatedEvents_ReturnsUnprocessableContent() {
        Calendar calendar = calendarFactory.create();
        eventFactory.create(EventTestFactoryOptions.builder().calendar(calendar).build());

        given().when().delete("/calendars/" + calendar.getId())
        .then().statusCode(HttpStatus.UNPROCESSABLE_CONTENT.value())
        .body("error", equalTo("Unprocessable Content"))
        .body("message", equalTo("Cannot delete this calendar as has associated events"))
        .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test
    public void deleteCalendarById_InvalidIdType_ReturnsBadRequest() {
        given().when().delete("/calendars/a")
        .then().statusCode(HttpStatus.BAD_REQUEST.value())
        .body("error", equalTo("Bad Request"))
        .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

}
