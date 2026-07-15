package com.sridhar.teams_backend.controller;

import com.sridhar.teams_backend.dto.request.CalendarEventRequest;
import com.sridhar.teams_backend.dto.response.CalendarEventResponse;
import com.sridhar.teams_backend.service.CalendarService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/calendar")
@CrossOrigin("http://localhost:5173")
public class CalendarController {

    private final CalendarService calendarService;

    public CalendarController(CalendarService calendarService) {
        this.calendarService = calendarService;
    }

    @PostMapping("/events")
    public ResponseEntity<CalendarEventResponse> createEvent(@Valid @RequestBody CalendarEventRequest request) {
        return new ResponseEntity<>(calendarService.createEvent(request), HttpStatus.CREATED);
    }

    @GetMapping("/events/{eventCode}")
    public ResponseEntity<CalendarEventResponse> getEvent(@PathVariable String eventCode) {
        return ResponseEntity.ok(calendarService.getEvent(eventCode));
    }

    @GetMapping("/events/user/{userId}")
    public ResponseEntity<List<CalendarEventResponse>> getEventsForUser(@PathVariable Long userId) {
        return ResponseEntity.ok(calendarService.getEventsForUser(userId));
    }

    @GetMapping("/events/user/{userId}/daily")
    public ResponseEntity<List<CalendarEventResponse>> getDailyView(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(calendarService.getDailyView(userId, date));
    }

    @GetMapping("/events/user/{userId}/weekly")
    public ResponseEntity<List<CalendarEventResponse>> getWeeklyView(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(calendarService.getWeeklyView(userId, date));
    }

    @GetMapping("/events/user/{userId}/monthly")
    public ResponseEntity<List<CalendarEventResponse>> getMonthlyView(
            @PathVariable Long userId,
            @RequestParam int year,
            @RequestParam int month) {
        return ResponseEntity.ok(calendarService.getMonthlyView(userId, year, month));
    }

    @GetMapping("/events/user/{userId}/reminders")
    public ResponseEntity<List<CalendarEventResponse>> getUpcomingReminders(@PathVariable Long userId) {
        return ResponseEntity.ok(calendarService.getUpcomingReminders(userId));
    }

    @PutMapping("/events/{eventCode}")
    public ResponseEntity<CalendarEventResponse> updateEvent(@PathVariable String eventCode,
                                                             @RequestBody CalendarEventRequest request) {
        return ResponseEntity.ok(calendarService.updateEvent(eventCode, request));
    }

    @DeleteMapping("/events/{eventCode}")
    public ResponseEntity<String> deleteEvent(@PathVariable String eventCode) {
        calendarService.deleteEvent(eventCode);
        return ResponseEntity.ok("Event is Deleted");
    }
}
