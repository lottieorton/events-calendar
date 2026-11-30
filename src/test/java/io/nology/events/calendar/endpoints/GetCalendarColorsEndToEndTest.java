package io.nology.events.calendar.endpoints;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

import io.nology.events.calendar.entities.CalendarColor;
import io.nology.events.config.BaseEndToEndTest;

public class GetCalendarColorsEndToEndTest extends BaseEndToEndTest {
    @Test 
    public void getAllCalendarColors_ReturnsOKAndListOfCalendarColors() {
        given().get("/calendars/colors")
        .then().statusCode(HttpStatus.OK.value())
        .body("$", hasSize(CalendarColor.values().length))
        .body("[0]", equalTo("PURPLE"));
    }
}
