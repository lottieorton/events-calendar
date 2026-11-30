package io.nology.events.calendar.endpoints;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import io.nology.events.calendar.dtos.CreateCalendarRequest;
import io.nology.events.config.BaseEndToEndTest;
import io.restassured.http.ContentType;

import static io.restassured.RestAssured.given;
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;
import static org.hamcrest.Matchers.equalTo;

@DisplayName("POST /calendars")
public class CreateCalendarEndToEndTest extends BaseEndToEndTest {
    
    @Test 
    public void createCalendar_ValidDto_ReturnsOKAndCalendar() {
        String data = """
            {  
                "name": "New calendar",
                "color": "BLUE"
            }""";

        given().contentType(ContentType.JSON).body(data)
        .when().post("/calendars")
        .then().statusCode(HttpStatus.CREATED.value())
        .body("name", equalTo("New calendar"))
        .body("color", equalTo("BLUE"))
        .body(matchesJsonSchemaInClasspath("schemas/calendar-schema.json"));
    }

    @Test 
    public void createCalendar_CaseInsensitiveCalendarColor_ReturnsOKAndCalendar() {
        String data = """
            {  
                "name": "New calendar",
                "color": "pUrPlE"
            }""";

        given().contentType(ContentType.JSON).body(data)
        .when().post("/calendars")
        .then().statusCode(HttpStatus.CREATED.value())
        .body("name", equalTo("New calendar"))
        .body("color", equalTo("PURPLE"))
        .body(matchesJsonSchemaInClasspath("schemas/calendar-schema.json"));
    }

    @Test 
    public void createCalendar_InvalidDto_ReturnsBadRequest() {
        CreateCalendarRequest data = new CreateCalendarRequest("", null);

        given().contentType(ContentType.JSON).body(data)
        .when().post("/calendars")
        .then().statusCode(HttpStatus.BAD_REQUEST.value())
        .body("error", equalTo("Bad Request"))
        .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }

    @Test 
    public void createCalendar_NoBody_ReturnsBadRequest() {
        given().contentType(ContentType.JSON)
        .when().post("/calendars")
        .then().statusCode(HttpStatus.BAD_REQUEST.value())
        .body("error", equalTo("Bad Request"))
        .body(matchesJsonSchemaInClasspath("schemas/api-error-schema.json"));
    }
}
