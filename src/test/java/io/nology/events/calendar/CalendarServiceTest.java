package io.nology.events.calendar;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import io.nology.events.calendar.dtos.CreateCalendarRequest;
import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.entities.CalendarColor;

@ExtendWith(MockitoExtension.class)
public class CalendarServiceTest {
    @Mock
    private CalendarRepository repo;

    @InjectMocks
    private CalendarService calendarService;

    @Test 
    public void findAll_CallsFindAll() {
        this.calendarService.findAll();
        verify(this.repo).findAll();
    }

    @Test 
    public void findById_CallsFindById() {
        this.calendarService.findById(1L);
        verify(this.repo).findById(1L);
    }

    @Test
    public void create_SavesCalendarInDb() {
        CreateCalendarRequest data = new CreateCalendarRequest("New calendar", CalendarColor.BLUE);
        when(this.repo.saveAndFlush(any(Calendar.class))).thenAnswer(e -> {
            Calendar savedCalendar = e.getArgument(0);
            savedCalendar.setId(1L);
            return savedCalendar;
        });
        
        Calendar result = this.calendarService.create(data);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("New calendar", result.getName());
        assertEquals(CalendarColor.BLUE, result.getColor());

        ArgumentCaptor<Calendar> calendarCaptor = ArgumentCaptor.forClass(Calendar.class);
        verify(this.repo).saveAndFlush(calendarCaptor.capture());
        
        Calendar capturedCalendar = calendarCaptor.getValue();
        assertEquals("New calendar", capturedCalendar.getName());
        assertEquals(CalendarColor.BLUE, capturedCalendar.getColor());
    }

    @Test
    public void getAllCalendarColors_ReturnsListOfCalendarColors() {
        List<CalendarColor> result = this.calendarService.getAllCalendarColors();

        assertNotNull(result);
        assertEquals(CalendarColor.values().length, result.size());
        assertEquals(CalendarColor.PURPLE, result.get(0));
    }
}
