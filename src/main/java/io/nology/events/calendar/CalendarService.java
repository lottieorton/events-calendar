package io.nology.events.calendar;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import io.nology.events.calendar.dtos.CreateCalendarRequest;
import io.nology.events.calendar.dtos.UpdateCalendarRequest;
import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.entities.CalendarColor;

@Service 
public class CalendarService {
    private CalendarRepository repo;

    public CalendarService(CalendarRepository repo) {
        this.repo = repo;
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

    public List<CalendarColor> getAllCalendarColors() {
        List<CalendarColor> colors = Arrays.stream(CalendarColor.values()).toList();
        return colors;
    }



    
}
