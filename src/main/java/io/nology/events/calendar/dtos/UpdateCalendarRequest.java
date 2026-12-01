package io.nology.events.calendar.dtos;

import io.nology.events.calendar.entities.CalendarColor;
import jakarta.validation.constraints.Pattern;

public record UpdateCalendarRequest (
    @Pattern(regexp = ".*\\S.*", message = "Name cannot be empty") String name,
    CalendarColor color
){}
