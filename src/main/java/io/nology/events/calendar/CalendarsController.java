package io.nology.events.calendar;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.nology.events.calendar.dtos.CalendarResponse;
import io.nology.events.calendar.dtos.CreateCalendarRequest;
import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.entities.CalendarColor;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/calendars")
@Tag(name = "Calendars Controller")
public class CalendarsController {
    private final CalendarService calendarService;

    public CalendarsController(CalendarService calendarService) {
        this.calendarService = calendarService;
    }

    @GetMapping()
    public ResponseEntity<List<CalendarResponse>> findAllCalendars() {
        List<Calendar> allCalendars = this.calendarService.findAll();
        return ResponseEntity.ok(CalendarResponse.of(allCalendars));
    }
    
    @PostMapping()
    public ResponseEntity<CalendarResponse> createCalendar(@Valid @RequestBody CreateCalendarRequest data) {
        Calendar result = this.calendarService.create(data);
        return new ResponseEntity<CalendarResponse>(CalendarResponse.of(result), HttpStatus.CREATED);
    }

    @GetMapping("/colors")
    public ResponseEntity<List<CalendarColor>> getAllCalendarColors() {
        List<CalendarColor> colors = this.calendarService.getAllCalendarColors();
        return ResponseEntity.ok(colors);
    }
    
}
