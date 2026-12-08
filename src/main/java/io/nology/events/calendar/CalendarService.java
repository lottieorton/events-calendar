package io.nology.events.calendar;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import io.nology.events.calendar.dtos.CreateCalendarRequest;
import io.nology.events.calendar.dtos.UpdateCalendarRequest;
import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.entities.CalendarColor;
import io.nology.events.common.exceptions.UnprocessableContentException;
import io.nology.events.event.EventRepository;
import io.nology.events.user.entities.User;

@Service
public class CalendarService {
    private final CalendarRepository repo;
    private final EventRepository eventRepo;

    public CalendarService(CalendarRepository repo, EventRepository eventRepo) {
        this.repo = repo;
        this.eventRepo = eventRepo;
    }

    public List<Calendar> findAll(User user) {
        return this.repo.findAllByUserId(user.getId());
    }

    public Optional<Calendar> findByIdAndUserId(Long id, Long userId) {
        return this.repo.findByIdAndUserId(id, userId);
    }

    public Calendar create(CreateCalendarRequest data, User user) {
        Calendar createdCalendar = new Calendar();
        createdCalendar.setName(data.name());
        createdCalendar.setColor(data.color());
        createdCalendar.setUser(user);

        this.repo.saveAndFlush(createdCalendar);
        return createdCalendar;
    }

    public Optional<Calendar> updateById(Long id, UpdateCalendarRequest data, User user) {
        Optional<Calendar> result = this.findByIdAndUserId(id, user.getId());

        if (result.isEmpty()) {
            return result;
        }

        Calendar foundCalendar = result.get();

        if (data.name() != null) {
            foundCalendar.setName(data.name());
        }
        if (data.color() != null) {
            foundCalendar.setColor(data.color());
        }

        this.repo.saveAndFlush(foundCalendar);
        return Optional.of(foundCalendar);
    }

    public boolean deleteById(Long id, User user) {
        Optional<Calendar> result = this.findByIdAndUserId(id, user.getId());
        if (result.isEmpty()) {
            return false;
        }
        if (this.eventRepo.existsByCalendarId(id)) {
            throw new UnprocessableContentException("Cannot delete this calendar as has associated events");
        }
        this.repo.delete(result.get());
        return true;
    }

    public List<CalendarColor> getAllCalendarColors() {
        return Arrays.stream(CalendarColor.values()).toList();
    }
}
