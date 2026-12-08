package io.nology.events.config.seeders;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import io.nology.events.calendar.CalendarRepository;
import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.entities.CalendarColor;
import io.nology.events.event.EventRepository;
import io.nology.events.event.entities.Event;
import io.nology.events.user.UserRepository;
import io.nology.events.user.entities.User;

@Component 
@Profile({"dev"})
public class DataSeeder implements CommandLineRunner {
    private final CalendarRepository calendarRepo;

    private final EventRepository eventRepo;

    private final UserRepository userRepo;

    private final PasswordEncoder passwordEncoder;

    private record CalendarSeedData(String name, CalendarColor color) {}

    public DataSeeder(
        CalendarRepository calendarRepo,
        EventRepository eventRepo,
        UserRepository userRepo,
        PasswordEncoder passwordEncoder
    ) {
        this.calendarRepo = calendarRepo;
        this.eventRepo = eventRepo;
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        User demoUser = seedUsers();
        List<Calendar> calendars = seedCalendars(demoUser);
        seedEvents(calendars);
    }

    private User seedUsers() {
        if (userRepo.count() > 0) {
            return userRepo.findAll().get(0);
        }

        User demoUser = new User(
            "demo@example.com",
            "Demo",
            "User",
            passwordEncoder.encode("Password123!")
        );
        return userRepo.saveAndFlush(demoUser);
    }

    private List<Calendar> seedCalendars(User owner) {
        List<CalendarSeedData> calendarData = List.of(
            new CalendarSeedData("Personal", CalendarColor.PURPLE),
            new CalendarSeedData("Family", CalendarColor.BLUE),
            new CalendarSeedData("Work", CalendarColor.GREEN)
        );

        List<Calendar> existingCalendars = new ArrayList<>(calendarRepo.findAllByUserId(owner.getId()));
        if (existingCalendars.size() >= calendarData.size()) {
            return existingCalendars;
        }

        Set<String> existingNames = existingCalendars.stream()
            .map(calendar -> calendar.getName().toLowerCase(Locale.ROOT))
            .collect(Collectors.toSet());

        int missingCount = calendarData.size() - existingCalendars.size();
        List<Calendar> calendarsToSave = new ArrayList<>();

        for (CalendarSeedData seed : calendarData) {
            if (calendarsToSave.size() >= missingCount) {
                break;
            }
            if (existingNames.contains(seed.name().toLowerCase(Locale.ROOT))) {
                continue;
            }
            Calendar newCalendar = new Calendar();
            newCalendar.setName(seed.name());
            newCalendar.setColor(seed.color());
            newCalendar.setUser(owner);
            calendarsToSave.add(newCalendar);
        }

        List<Calendar> savedCalendars = calendarRepo.saveAllAndFlush(calendarsToSave);
        existingCalendars.addAll(savedCalendars);
        return existingCalendars;
    }
    
    private void seedEvents(List<Calendar> calendars) {
        if(eventRepo.count() > 0) {
            return;
        };

        Event event1 = createEvent("Go to the gym", "Attend the HIIT Class. Remember to bring a towel.", calendars.get(0), Instant.parse("2026-11-12T17:00:00Z"), Instant.parse("2026-11-12T18:00:00Z"), false);
        eventRepo.saveAndFlush(event1);
        Event event2 = createEvent("Beach day", "Drive down to Wattamola beach with a picnic.", calendars.get(1), LocalDate.of(2026, 11, 12).atStartOfDay(ZoneId.of("Australia/Sydney")).toInstant(), LocalDate.of(2026, 11, 13).atStartOfDay(ZoneId.of("Australia/Sydney")).toInstant(), true);
        eventRepo.saveAndFlush(event2);
        Event event3 = createEvent("Finish auth ticket", "Complete the backend authentication configuration ticket.", calendars.get(2), Instant.parse("2026-11-13T09:00:00Z"), Instant.parse("2026-11-12T16:00:00Z"), false);
        eventRepo.saveAndFlush(event3);

    }

    private Event createEvent(String title, String description, Calendar calendar, Instant startAt, Instant endAt, Boolean isAllDay) {
        return new Event(title, description, calendar, startAt, endAt, isAllDay);
    }
}
