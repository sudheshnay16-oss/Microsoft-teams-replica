package com.sridhar.teams_backend.service.impl;

import com.sridhar.teams_backend.dto.request.CalendarEventRequest;
import com.sridhar.teams_backend.dto.response.CalendarEventResponse;
import com.sridhar.teams_backend.entity.CalendarEvent;
import com.sridhar.teams_backend.entity.Meeting;
import com.sridhar.teams_backend.entity.Users;
import com.sridhar.teams_backend.exception.ResourceNotFoundException;
import com.sridhar.teams_backend.repository.CalendarEventRepo;
import com.sridhar.teams_backend.repository.MeetingRepo;
import com.sridhar.teams_backend.repository.UserRepo;
import com.sridhar.teams_backend.service.CalendarService;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

@Service
public class CalendarServiceImpl implements CalendarService {

    private final CalendarEventRepo eventRepo;
    private final UserRepo userRepo;
    private final MeetingRepo meetingRepo;

    public CalendarServiceImpl(CalendarEventRepo eventRepo,
                               UserRepo userRepo,
                               MeetingRepo meetingRepo) {
        this.eventRepo = eventRepo;
        this.userRepo = userRepo;
        this.meetingRepo = meetingRepo;
    }

    @Override
    public CalendarEventResponse createEvent(CalendarEventRequest request) {
        Users user = userRepo.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Meeting meeting = null;
        if (request.getMeetingCode() != null && !request.getMeetingCode().isBlank()) {
            meeting = meetingRepo.findByMeetingCode(request.getMeetingCode())
                    .orElseThrow(() -> new ResourceNotFoundException("Meeting not found"));
        }

        CalendarEvent event = CalendarEvent.builder()
                .eventCode(UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .title(request.getTitle())
                .description(request.getDescription())
                .user(user)
                .meeting(meeting)
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .allDay(Boolean.TRUE.equals(request.getAllDay()))
                .reminderMinutesBefore(request.getReminderMinutesBefore())
                .reminderSent(false)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        return mapToResponse(eventRepo.save(event));
    }

    @Override
    public CalendarEventResponse getEvent(String eventCode) {
        return mapToResponse(findEvent(eventCode));
    }

    @Override
    public List<CalendarEventResponse> getEventsForUser(Long userId) {
        return eventRepo.findByUserIdOrderByStartTimeAsc(userId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<CalendarEventResponse> getDailyView(Long userId, LocalDate date) {
        return getEventsBetween(userId, date.atStartOfDay(), date.plusDays(1).atStartOfDay());
    }

    @Override
    public List<CalendarEventResponse> getWeeklyView(Long userId, LocalDate date) {
        LocalDate weekStart = date.with(DayOfWeek.MONDAY);
        return getEventsBetween(userId, weekStart.atStartOfDay(), weekStart.plusDays(7).atStartOfDay());
    }

    @Override
    public List<CalendarEventResponse> getMonthlyView(Long userId, int year, int month) {
        YearMonth yearMonth = YearMonth.of(year, month);
        return getEventsBetween(userId,
                yearMonth.atDay(1).atStartOfDay(),
                yearMonth.plusMonths(1).atDay(1).atStartOfDay());
    }

    @Override
    public List<CalendarEventResponse> getUpcomingReminders(Long userId) {
        LocalDateTime now = LocalDateTime.now();
        return eventRepo.findByReminderSentFalseAndReminderMinutesBeforeNotNull().stream()
                .filter(event -> event.getUser().getId().equals(userId))
                .filter(event -> !event.getStartTime().isBefore(now))
                .filter(event -> event.getStartTime()
                        .minusMinutes(event.getReminderMinutesBefore())
                        .isBefore(now))
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public CalendarEventResponse updateEvent(String eventCode, CalendarEventRequest request) {
        CalendarEvent event = findEvent(eventCode);
        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setStartTime(request.getStartTime());
        event.setEndTime(request.getEndTime());
        event.setAllDay(Boolean.TRUE.equals(request.getAllDay()));
        event.setReminderMinutesBefore(request.getReminderMinutesBefore());
        event.setUpdatedAt(LocalDateTime.now());
        return mapToResponse(eventRepo.save(event));
    }

    @Override
    public void deleteEvent(String eventCode) {
        eventRepo.delete(findEvent(eventCode));
    }

    private List<CalendarEventResponse> getEventsBetween(Long userId,
                                                         LocalDateTime start,
                                                         LocalDateTime end) {
        return eventRepo.findByUserIdAndStartTimeBetweenOrderByStartTimeAsc(userId, start, end).stream()
                .map(this::mapToResponse)
                .toList();
    }

    private CalendarEvent findEvent(String eventCode) {
        return eventRepo.findByEventCode(eventCode)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
    }

    private CalendarEventResponse mapToResponse(CalendarEvent event) {
        return CalendarEventResponse.builder()
                .id(event.getId())
                .eventCode(event.getEventCode())
                .title(event.getTitle())
                .description(event.getDescription())
                .userId(event.getUser().getId())
                .meetingCode(event.getMeeting() == null ? null : event.getMeeting().getMeetingCode())
                .startTime(event.getStartTime())
                .endTime(event.getEndTime())
                .allDay(event.getAllDay())
                .reminderMinutesBefore(event.getReminderMinutesBefore())
                .reminderSent(event.getReminderSent())
                .build();
    }
}
