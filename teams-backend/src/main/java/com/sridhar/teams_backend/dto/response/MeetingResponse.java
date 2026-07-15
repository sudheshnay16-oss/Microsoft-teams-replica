package com.sridhar.teams_backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class MeetingResponse {
    private Long id;
    private String meetingCode;
    private String title;
    private String description;
    private Long hostId;
    private String hostName;
    private String channelCode;
    private LocalDateTime scheduledAt;
    private Integer durationMinutes;
    private String status;
    private Boolean recordingEnabled;
    private String screenSharingByName;
    private LocalDateTime startedAt;
    private LocalDateTime endedAt;
}
