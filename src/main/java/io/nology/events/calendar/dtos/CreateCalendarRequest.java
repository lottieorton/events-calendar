package io.nology.events.calendar.dtos;

import io.nology.events.calendar.entities.CalendarColor;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateCalendarRequest (
    @NotBlank(message = "Name cannot be empty") String name,
    @NotNull(message = "Color is required") CalendarColor color
) {}
