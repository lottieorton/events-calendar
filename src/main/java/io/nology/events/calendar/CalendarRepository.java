package io.nology.events.calendar;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import io.nology.events.calendar.entities.Calendar;

public interface CalendarRepository extends JpaRepository<Calendar, Long> {
    List<Calendar> findAllByUserId(Long userId);

    Optional<Calendar> findByIdAndUserId(Long id, Long userId);
}
