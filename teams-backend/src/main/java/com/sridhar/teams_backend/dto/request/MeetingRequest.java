package com.sridhar.teams_backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class MeetingRequest {
    @NotBlank(message = "Meeting title is needed")
    private String title;
    private String description;
    @NotNull(message = "Host id is needed")
    private Long hostId;
    @NotNull(message = "Scheduled time is needed")
    private LocalDateTime scheduledAt;
    @NotNull(message = "Duration is needed")
    private Integer durationMinutes;
    private String channelCode;
}
