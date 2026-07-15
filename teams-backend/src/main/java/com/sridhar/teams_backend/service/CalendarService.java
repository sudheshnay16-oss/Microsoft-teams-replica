package com.sridhar.teams_backend.service;

import com.sridhar.teams_backend.dto.request.CalendarEventRequest;
import com.sridhar.teams_backend.dto.response.CalendarEventResponse;
import jakarta.validation.Valid;

import java.time.LocalDate;
import java.util.List;

public interface CalendarService {
    CalendarEventResponse createEvent(@Valid CalendarEventRequest request);
    CalendarEventResponse getEvent(String eventCode);
    List<CalendarEventResponse> getEventsForUser(Long userId);
    List<CalendarEventResponse> getDailyView(Long userId, LocalDate date);
    List<CalendarEventResponse> getWeeklyView(Long userId, LocalDate date);
    List<CalendarEventResponse> getMonthlyView(Long userId, int year, int month);
    List<CalendarEventResponse> getUpcomingReminders(Long userId);
    CalendarEventResponse updateEvent(String eventCode, @Valid CalendarEventRequest request);
    void deleteEvent(String eventCode);
}
