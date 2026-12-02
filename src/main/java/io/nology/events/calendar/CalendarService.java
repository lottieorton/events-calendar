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

@Service 
public class CalendarService {
    private CalendarRepository repo;
    private EventRepository eventRepo;

    public CalendarService(CalendarRepository repo, EventRepository eventRepo) {
        this.repo = repo;
        this.eventRepo = eventRepo;
    }

    public List<Calendar> findAll() {
        return this.repo.findAll();
    }

    public Optional<Calendar> findById(Long id) {
        return this.repo.findById(id);
    }

    public Calendar create(CreateCalendarRequest data) {
        Calendar createdCalendar = new Calendar();
        createdCalendar.setName(data.name());
        createdCalendar.setColor(data.color());

        this.repo.saveAndFlush(createdCalendar);
        return createdCalendar;
    }

    public Optional<Calendar> updateById(Long id, UpdateCalendarRequest data) {
        Optional<Calendar> result = this.findById(id);
        
        if(result.isEmpty()) {
            return result;
        }

        Calendar foundCalendar = result.get();

        if(data.name() != null) {
            foundCalendar.setName(data.name());
        }
        if(data.color() != null) {
            foundCalendar.setColor(data.color());
        }

        this.repo.saveAndFlush(foundCalendar);
        return Optional.of(foundCalendar);
    }

    public boolean deleteById(Long id) {
        Optional<Calendar> result = this.findById(id);
        if(result.isEmpty()) {
            return false;
        }
        if(this.eventRepo.existsByCalendarId(id)) {
            throw new UnprocessableContentException("Cannot delete this calendar as has associated events");
        }
        this.repo.delete(result.get());
        return true;

    }

    public List<CalendarColor> getAllCalendarColors() {
        List<CalendarColor> colors = Arrays.stream(CalendarColor.values()).toList();
        return colors;
    }
    
}
