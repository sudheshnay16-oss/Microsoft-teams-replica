package com.sridhar.teams_backend.repository;

import com.sridhar.teams_backend.entity.CalendarEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CalendarEventRepo extends JpaRepository<CalendarEvent, Long> {
    Optional<CalendarEvent> findByEventCode(String eventCode);
    List<CalendarEvent> findByUserIdOrderByStartTimeAsc(Long userId);
    List<CalendarEvent> findByUserIdAndStartTimeBetweenOrderByStartTimeAsc(Long userId,
                                                                           LocalDateTime start,
                                                                           LocalDateTime end);
    List<CalendarEvent> findByReminderSentFalseAndReminderMinutesBeforeNotNull();
}
