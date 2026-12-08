package io.nology.events.event;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import io.nology.events.event.entities.Event;

public interface EventRepository extends JpaRepository<Event, Long> {

    @EntityGraph(attributePaths = "calendar")
    List<Event> findAllByCalendarUserId(Long userId);

    @EntityGraph(attributePaths = "calendar")
    Optional<Event> findByIdAndCalendarUserId(Long id, Long userId);

    boolean existsByCalendarId(Long calendarId);
}
