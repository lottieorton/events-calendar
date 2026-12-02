package io.nology.events.calendar;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import io.nology.events.calendar.dtos.CreateCalendarRequest;
import io.nology.events.calendar.dtos.UpdateCalendarRequest;
import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.entities.CalendarColor;
import io.nology.events.common.exceptions.UnprocessableContentException;
import io.nology.events.event.EventRepository;

@ExtendWith(MockitoExtension.class)
public class CalendarServiceTest {
    @Mock
    private CalendarRepository repo;

    @Mock 
    private EventRepository eventRepo;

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
    public void updateById_WhenCalendarExists_Saves() {
        UpdateCalendarRequest data = new UpdateCalendarRequest("Updated calendar", CalendarColor.BLUE);
        Calendar calendar = new Calendar();

        when(this.repo.findById(1L)).thenReturn(Optional.of(calendar));
        
        this.calendarService.updateById(1L, data);

        verify(this.repo).saveAndFlush(calendar);
    }

    @Test 
    public void updateById_WhenCalendarExistsUpdatesValues_Saves() {
      UpdateCalendarRequest data = new UpdateCalendarRequest("Updated calendar", CalendarColor.PURPLE);
        Calendar calendar = new Calendar();
        calendar.setName("Old name");
        calendar.setColor(CalendarColor.BLUE);
        
        when(this.repo.findById(1L)).thenReturn(Optional.of(calendar));
        
        this.calendarService.updateById(1L, data);

        ArgumentCaptor<Calendar> calendarCaptor = ArgumentCaptor.forClass(Calendar.class);
        verify(this.repo).saveAndFlush(calendarCaptor.capture());

        Calendar capturedCalendar = calendarCaptor.getValue();
        
        assertEquals("Updated calendar", capturedCalendar.getName());
        assertEquals(CalendarColor.PURPLE, capturedCalendar.getColor());
    }

    @Test 
    public void updateById_WithNullFields_DoesNotUpdateField() {
      UpdateCalendarRequest data = new UpdateCalendarRequest(null, null);
        Calendar calendar = new Calendar();
        calendar.setName("Old name");
        calendar.setColor(CalendarColor.BLUE);
        
        when(this.repo.findById(1L)).thenReturn(Optional.of(calendar));
        
        this.calendarService.updateById(1L, data);

        ArgumentCaptor<Calendar> calendarCaptor = ArgumentCaptor.forClass(Calendar.class);
        verify(this.repo).saveAndFlush(calendarCaptor.capture());

        Calendar capturedCalendar = calendarCaptor.getValue();
        
        assertEquals("Old name", capturedCalendar.getName());
        assertEquals(CalendarColor.BLUE, capturedCalendar.getColor());
    }

    @Test 
    public void updateById_WhenCalendarDoesNotExist_DoesNotSave() {
        UpdateCalendarRequest data = new UpdateCalendarRequest("Updated calendar", CalendarColor.PURPLE);
        
        when(this.repo.findById(1L)).thenReturn(Optional.empty());
        
        this.calendarService.updateById(1L, data);

        verify(this.repo, never()).saveAndFlush(any(Calendar.class));
    }

    @Test 
    public void deleteById_WhenCalendarExists_DeletesAndReturnsTrue() {
        Calendar calendar = new Calendar();
        when(this.repo.findById(1L)).thenReturn(Optional.of(calendar));

        boolean result = this.calendarService.deleteById(1L);

        assertTrue(result);
        verify(this.repo).delete(calendar);
    }

    @Test
    public void deleteById_WhenCalendarDoesNotExist_DoesNotDeleteAndReturnsFalse() {
        when(this.repo.findById(1L)).thenReturn(Optional.empty());

        boolean result = this.calendarService.deleteById(1L);

        assertFalse(result);
        verify(this.repo, never()).delete(any(Calendar.class));
    }

    @Test
    public void deleteById_WhenCalendarHasAssociatedEvents_ThrowsException() {
        Calendar calendar = new Calendar();
        when(this.repo.findById(1L)).thenReturn(Optional.of(calendar));
        when(this.eventRepo.existsByCalendarId(1L)).thenReturn(true);

        assertThrows(UnprocessableContentException.class, () -> this.calendarService.deleteById(1L));

        verify(this.repo, never()).delete(any(Calendar.class));
    }

    @Test
    public void getAllCalendarColors_ReturnsListOfCalendarColors() {
        List<CalendarColor> result = this.calendarService.getAllCalendarColors();

        assertNotNull(result);
        assertEquals(CalendarColor.values().length, result.size());
        assertEquals(CalendarColor.PURPLE, result.get(0));
    }

}
