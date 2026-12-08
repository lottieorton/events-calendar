package io.nology.events.event;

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

import io.nology.events.common.exceptions.NotFoundException;
import io.nology.events.common.exceptions.UnauthorizedException;
import io.nology.events.event.dtos.CreateEventRequest;
import io.nology.events.event.dtos.EventResponse;
import io.nology.events.event.dtos.UpdateEventRequest;
import io.nology.events.event.entities.Event;
import io.nology.events.user.entities.User;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/events")
@Tag(name = "Events Controller")
@SecurityRequirement(name = "bearerAuth")
public class EventsController {
    private final EventService eventService;

    public EventsController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping()
    public ResponseEntity<List<EventResponse>> findAllEvents(@AuthenticationPrincipal User currentUser) {
        User user = requireCurrentUser(currentUser);
        List<Event> allEvents = this.eventService.findAll(user);
        return ResponseEntity.ok(EventResponse.of(allEvents));
    }

    @PostMapping()
    public ResponseEntity<EventResponse> createEvent(
        @Valid @RequestBody CreateEventRequest data,
        @AuthenticationPrincipal User currentUser
    ) {
        User user = requireCurrentUser(currentUser);
        Event result = this.eventService.create(data, user);
        return new ResponseEntity<>(EventResponse.of(result), HttpStatus.CREATED);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<EventResponse> updateEventById(
        @PathVariable Long id,
        @Valid @RequestBody UpdateEventRequest data,
        @AuthenticationPrincipal User currentUser
    ) {
        User user = requireCurrentUser(currentUser);
        Event result = this.eventService.updateById(id, data, user)
            .orElseThrow(() -> new NotFoundException("Could not find event with id " + id));
        return ResponseEntity.ok(EventResponse.of(result));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEventById(
        @PathVariable Long id,
        @AuthenticationPrincipal User currentUser
    ) {
        User user = requireCurrentUser(currentUser);
        boolean isDeleted = this.eventService.deleteById(id, user);
        if (isDeleted) {
            return ResponseEntity.noContent().build();
        }
        throw new NotFoundException("Could not find event with id " + id);
    }

    private User requireCurrentUser(User currentUser) {
        if (currentUser == null) {
            throw new UnauthorizedException("Authentication required");
        }
        return currentUser;
    }
}
