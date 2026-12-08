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

import org.junit.jupiter.api.BeforeEach;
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
import io.nology.events.user.entities.User;

@ExtendWith(MockitoExtension.class)
public class CalendarServiceTest {
    @Mock
    private CalendarRepository repo;

    @Mock
    private EventRepository eventRepo;

    @InjectMocks
    private CalendarService calendarService;

    private User user;

    @BeforeEach
    public void setUp() {
        this.user = new User("alice@example.com", "Alice", "Smith", "hash");
        this.user.setId(10L);
    }

    @Test
    public void findAll_CallsFindAllByUserId() {
        this.calendarService.findAll(this.user);
        verify(this.repo).findAllByUserId(10L);
    }

    @Test
    public void findByIdAndUserId_CallsFindByIdAndUserId() {
        this.calendarService.findByIdAndUserId(1L, 10L);
        verify(this.repo).findByIdAndUserId(1L, 10L);
    }

    @Test
    public void create_SavesCalendarWithAuthenticatedUserInDb() {
        CreateCalendarRequest data = new CreateCalendarRequest("New calendar", CalendarColor.BLUE);
        when(this.repo.saveAndFlush(any(Calendar.class))).thenAnswer(e -> {
            Calendar savedCalendar = e.getArgument(0);
            savedCalendar.setId(1L);
            return savedCalendar;
        });

        Calendar result = this.calendarService.create(data, this.user);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("New calendar", result.getName());
        assertEquals(CalendarColor.BLUE, result.getColor());
        assertEquals(this.user, result.getUser());

        ArgumentCaptor<Calendar> calendarCaptor = ArgumentCaptor.forClass(Calendar.class);
        verify(this.repo).saveAndFlush(calendarCaptor.capture());

        Calendar capturedCalendar = calendarCaptor.getValue();
        assertEquals("New calendar", capturedCalendar.getName());
        assertEquals(CalendarColor.BLUE, capturedCalendar.getColor());
        assertEquals(this.user, capturedCalendar.getUser());
    }

    @Test
    public void updateById_WhenCalendarBelongsToUser_Saves() {
        UpdateCalendarRequest data = new UpdateCalendarRequest("Updated calendar", CalendarColor.BLUE);
        Calendar calendar = new Calendar();
        calendar.setUser(this.user);

        when(this.repo.findByIdAndUserId(1L, 10L)).thenReturn(Optional.of(calendar));

        this.calendarService.updateById(1L, data, this.user);

        verify(this.repo).saveAndFlush(calendar);
    }

    @Test
    public void updateById_WhenCalendarBelongsToUserUpdatesValues_Saves() {
        UpdateCalendarRequest data = new UpdateCalendarRequest("Updated calendar", CalendarColor.PURPLE);
        Calendar calendar = new Calendar();
        calendar.setName("Old name");
        calendar.setColor(CalendarColor.BLUE);
        calendar.setUser(this.user);

        when(this.repo.findByIdAndUserId(1L, 10L)).thenReturn(Optional.of(calendar));

        this.calendarService.updateById(1L, data, this.user);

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
        calendar.setUser(this.user);

        when(this.repo.findByIdAndUserId(1L, 10L)).thenReturn(Optional.of(calendar));

        this.calendarService.updateById(1L, data, this.user);

        ArgumentCaptor<Calendar> calendarCaptor = ArgumentCaptor.forClass(Calendar.class);
        verify(this.repo).saveAndFlush(calendarCaptor.capture());

        Calendar capturedCalendar = calendarCaptor.getValue();
        assertEquals("Old name", capturedCalendar.getName());
        assertEquals(CalendarColor.BLUE, capturedCalendar.getColor());
    }

    @Test
    public void updateById_WhenCalendarDoesNotExistOrBelongsToOtherUser_ReturnsEmptyAndDoesNotSave() {
        UpdateCalendarRequest data = new UpdateCalendarRequest("Updated calendar", CalendarColor.PURPLE);

        when(this.repo.findByIdAndUserId(1L, 10L)).thenReturn(Optional.empty());

        Optional<Calendar> result = this.calendarService.updateById(1L, data, this.user);

        assertTrue(result.isEmpty());
        verify(this.repo, never()).saveAndFlush(any(Calendar.class));
    }

    @Test
    public void deleteById_WhenCalendarBelongsToUser_DeletesAndReturnsTrue() {
        Calendar calendar = new Calendar();
        calendar.setUser(this.user);
        when(this.repo.findByIdAndUserId(1L, 10L)).thenReturn(Optional.of(calendar));

        boolean result = this.calendarService.deleteById(1L, this.user);

        assertTrue(result);
        verify(this.repo).delete(calendar);
    }

    @Test
    public void deleteById_WhenCalendarDoesNotExistOrBelongsToOtherUser_DoesNotCheckEventsOrDeleteAndReturnsFalse() {
        when(this.repo.findByIdAndUserId(1L, 10L)).thenReturn(Optional.empty());

        boolean result = this.calendarService.deleteById(1L, this.user);

        assertFalse(result);
        verify(this.eventRepo, never()).existsByCalendarId(1L);
        verify(this.repo, never()).delete(any(Calendar.class));
    }

    @Test
    public void deleteById_WhenCalendarHasAssociatedEvents_ThrowsException() {
        Calendar calendar = new Calendar();
        calendar.setUser(this.user);
        when(this.repo.findByIdAndUserId(1L, 10L)).thenReturn(Optional.of(calendar));
        when(this.eventRepo.existsByCalendarId(1L)).thenReturn(true);

        assertThrows(UnprocessableContentException.class, () -> this.calendarService.deleteById(1L, this.user));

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
