package io.nology.events.event;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.openapitools.jackson.nullable.JsonNullable;
import org.springframework.stereotype.Service;

import io.nology.events.calendar.CalendarService;
import io.nology.events.calendar.entities.Calendar;
import io.nology.events.common.exceptions.UnprocessableContentException;
import io.nology.events.common.utils.JsonNullableUtils;
import io.nology.events.common.utils.TextUtils;
import io.nology.events.event.dtos.CreateEventRequest;
import io.nology.events.event.dtos.UpdateEventRequest;
import io.nology.events.event.entities.Event;
import io.nology.events.user.entities.User;

@Service
public class EventService {
    private final EventRepository repo;
    private final CalendarService calendarService;

    public EventService(EventRepository repo, CalendarService calendarService) {
        this.repo = repo;
        this.calendarService = calendarService;
    }

    public List<Event> findAll(User user) {
        return this.repo.findAllByCalendarUserId(user.getId());
    }

    public Optional<Event> findByIdAndUserId(Long id, Long userId) {
        return this.repo.findByIdAndCalendarUserId(id, userId);
    }

    public Event create(CreateEventRequest data, User user) {
        Calendar foundCalendar = resolveCalendar(data.calendarId(), user);
        validateDates(data.startAt(), data.endAt());

        Event createdEvent = new Event(
            data.title(),
            data.description(),
            foundCalendar,
            data.startAt(),
            data.endAt(),
            data.isAllDay()
        );

        this.repo.saveAndFlush(createdEvent);
        return createdEvent;
    }

    public Optional<Event> updateById(Long id, UpdateEventRequest data, User user) {
        Optional<Event> result = this.findByIdAndUserId(id, user.getId());
        if (result.isEmpty()) {
            return result;
        }
        Event event = result.get();

        Instant startAt = Optional.ofNullable(data.startAt())
            .filter(JsonNullable::isPresent)
            .map(JsonNullable::get)
            .orElse(event.getStartAt());
        Instant endAt = Optional.ofNullable(data.endAt())
            .filter(JsonNullable::isPresent)
            .map(JsonNullable::get)
            .orElse(event.getEndAt());
        validateDates(startAt, endAt);

        JsonNullableUtils.updateNonNull(data.title(), event::setTitle);
        JsonNullableUtils.update(data.description(), TextUtils::blankToNull, event::setDescription);
        JsonNullableUtils.updateNonNull(data.calendarId(), calendarId -> {
            Calendar calendar = resolveCalendar(calendarId, user);
            event.setCalendar(calendar);
        });

        JsonNullableUtils.updateNonNull(data.startAt(), event::setStartAt);
        JsonNullableUtils.updateNonNull(data.endAt(), event::setEndAt);
        JsonNullableUtils.updateNonNull(data.isAllDay(), event::setIsAllDay);

        this.repo.saveAndFlush(event);

        return Optional.of(event);
    }

    public boolean deleteById(Long id, User user) {
        Optional<Event> result = this.findByIdAndUserId(id, user.getId());
        if (result.isEmpty()) {
            return false;
        }
        this.repo.delete(result.get());
        return true;
    }

    private Calendar resolveCalendar(Long id, User user) {
        Optional<Calendar> returnedCalendar = this.calendarService.findByIdAndUserId(id, user.getId());
        if (returnedCalendar.isEmpty()) {
            throw new UnprocessableContentException("No calendar with id " + id);
        }
        return returnedCalendar.get();
    }

    private void validateDates(Instant startAt, Instant endAt) {
        if (startAt.isAfter(endAt) || startAt.equals(endAt)) {
            throw new UnprocessableContentException("End At date and time must be after Start At date and time");
        }
    }
}
