package io.nology.events.calendar;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.nology.events.calendar.dtos.CalendarResponse;
import io.nology.events.calendar.dtos.CreateCalendarRequest;
import io.nology.events.calendar.dtos.UpdateCalendarRequest;
import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.entities.CalendarColor;
import io.nology.events.common.exceptions.NotFoundException;
import io.nology.events.common.exceptions.UnauthorizedException;
import io.nology.events.user.entities.User;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/calendars")
@Tag(name = "Calendars Controller")
@SecurityRequirement(name = "bearerAuth")
public class CalendarsController {
    private final CalendarService calendarService;

    public CalendarsController(CalendarService calendarService) {
        this.calendarService = calendarService;
    }

    @GetMapping()
    public ResponseEntity<List<CalendarResponse>> findAllCalendars(@AuthenticationPrincipal User currentUser) {
        User user = requireCurrentUser(currentUser);
        List<Calendar> allCalendars = this.calendarService.findAll(user);
        return ResponseEntity.ok(CalendarResponse.of(allCalendars));
    }

    @PostMapping()
    public ResponseEntity<CalendarResponse> createCalendar(
        @Valid @RequestBody CreateCalendarRequest data,
        @AuthenticationPrincipal User currentUser
    ) {
        User user = requireCurrentUser(currentUser);
        Calendar result = this.calendarService.create(data, user);
        return new ResponseEntity<>(CalendarResponse.of(result), HttpStatus.CREATED);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<CalendarResponse> updateCalendarById(
        @PathVariable Long id,
        @Valid @RequestBody UpdateCalendarRequest data,
        @AuthenticationPrincipal User currentUser
    ) {
        User user = requireCurrentUser(currentUser);
        Calendar result = this.calendarService.updateById(id, data, user)
            .orElseThrow(() -> new NotFoundException("Could not find calendar with id " + id));
        return ResponseEntity.ok(CalendarResponse.of(result));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCalendarById(
        @PathVariable Long id,
        @AuthenticationPrincipal User currentUser
    ) {
        User user = requireCurrentUser(currentUser);
        boolean isDeleted = this.calendarService.deleteById(id, user);
        if (isDeleted) {
            return ResponseEntity.noContent().build();
        }
        throw new NotFoundException("Could not find calendar with id " + id);
    }

    @GetMapping("/colors")
    public ResponseEntity<List<CalendarColor>> getAllCalendarColors() {
        List<CalendarColor> colors = this.calendarService.getAllCalendarColors();
        return ResponseEntity.ok(colors);
    }

    private User requireCurrentUser(User currentUser) {
        if (currentUser == null) {
            throw new UnauthorizedException("Authentication required");
        }
        return currentUser;
    }
}
