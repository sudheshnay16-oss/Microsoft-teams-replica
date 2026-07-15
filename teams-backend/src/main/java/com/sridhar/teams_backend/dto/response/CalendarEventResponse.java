package com.sridhar.teams_backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class CalendarEventResponse {
    private Long id;
    private String eventCode;
    private String title;
    private String description;
    private Long userId;
    private String meetingCode;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Boolean allDay;
    private Integer reminderMinutesBefore;
    private Boolean reminderSent;
}
