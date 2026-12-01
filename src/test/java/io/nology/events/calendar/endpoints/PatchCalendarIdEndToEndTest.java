package io.nology.events.calendar.endpoints;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;

import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.entities.CalendarColor;
import io.nology.events.calendar.factory.CalendarTestFactory;
import io.nology.events.calendar.factory.CalendarTestFactoryOptions;
import io.nology.events.config.BaseEndToEndTest;
import io.restassured.http.ContentType;

@DisplayName("PATCH /calendars")
public class PatchCalendarIdEndToEndTest extends BaseEndToEndTest {
    private final CalendarTestFactory calendarFactory;

    @Autowired
    public PatchCalendarIdEndToEndTest(CalendarTestFactory calendarFactory) {
        this.calendarFactory = calendarFactory;
    }

    @Test 
    public void updateCalendarById_CalendarInDB_ReturnsOKAndUpdatedCalendar() {
        Calendar calendar = this.calendarFactory.create(CalendarTestFactoryOptions.builder().name("Old calendar").color(CalendarColor.PINK).build());
        var data = """
            {  
                "name": "Holidays",
                "color": "PURPLE"
            }""";

         given().contentType(ContentType.JSON).body(data)
         .when().patch("/calendars/" + calendar.getId())
        .then().statusCode(HttpStatus.OK.value())
        .body("name", equalTo("Holidays"))
        .body("color", equalTo("PURPLE"))
        .body(matchesJsonSchemaInClasspath("schemas/calendar-schema.json"));
    }

    @Test 
    public void updateCalendarById_CalendarInDBAndPartialUpdate_ReturnsOKAndUpdatedCalendar() {
        Calendar calendar = this.calendarFactory.create(CalendarTestFactoryOptions.builder().name("Old calendar").color(CalendarColor.PINK).build());
        var data = """
            {  
                "name": "Holidays"
            }""";

         given().contentType(ContentType.JSON).body(data)
         .when().patch("/calendars/" + calendar.getId())
        .then().statusCode(HttpStatus.OK.value())
        .body("name", equalTo("Holidays"))
        .body("color", equalTo("PINK"))
        .body(matchesJsonSchemaInClasspath("schemas/calendar-schema.json"));
    }

    @Test 
    public void updateCalendarById_CalendarNotInDB_ReturnsBadRequest() {
        var data = """
            {  
                "name": "Holidays",
                "color": "PURPLE"
            }""";

         given().contentType(ContentType.JSON).body(data)
         .when().patch("/calendars/1")
        .then().statusCode(HttpStatus.NOT_FOUND.value())
        .body("error", equalTo("Not Found"))
        .body("message", equalTo("Could not find calendar with id 1"))
        .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test 
    public void updateCalendarById_InvalidDTO_ReturnsBadRequest() {
        Calendar calendar = this.calendarFactory.create(CalendarTestFactoryOptions.builder().name("Old calendar").color(CalendarColor.PINK).build());
        var data = """
            {  
                "name": "",
                "color": "Happy"
            }""";

         given().contentType(ContentType.JSON).body(data)
         .when().patch("/calendars/" + calendar.getId())
        .then().statusCode(HttpStatus.BAD_REQUEST.value())
        .body("error", equalTo("Bad Request"))
        .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test 
    public void updateCalendarById_NoBody_ReturnsBadRequest() {
        Calendar calendar = this.calendarFactory.create(CalendarTestFactoryOptions.builder().name("Old calendar").color(CalendarColor.PINK).build());

         given().contentType(ContentType.JSON)
         .when().patch("/calendars/" + calendar.getId())
        .then().statusCode(HttpStatus.BAD_REQUEST.value())
        .body("error", equalTo("Bad Request"))
        .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test 
    public void updateCalendarById_InvalidIdType_ReturnsBadRequest() {
        var data = """
            {  
                "name": "",
                "color": "Happy"
            }""";

         given().contentType(ContentType.JSON).body(data)
         .when().patch("/calendars/a")
        .then().statusCode(HttpStatus.BAD_REQUEST.value())
        .body("error", equalTo("Bad Request"))
        .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
