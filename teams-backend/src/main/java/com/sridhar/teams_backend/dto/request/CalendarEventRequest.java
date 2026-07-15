package com.sridhar.teams_backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CalendarEventRequest {
    @NotBlank(message = "Event title is needed")
    private String title;
    private String description;
    @NotNull(message = "User id is needed")
    private Long userId;
    @NotNull(message = "Start time is needed")
    private LocalDateTime startTime;
    @NotNull(message = "End time is needed")
    private LocalDateTime endTime;
    private Boolean allDay = false;
    private Integer reminderMinutesBefore;
    private String meetingCode;
}
