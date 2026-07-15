package com.sridhar.teams_backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class MeetingParticipantResponse {
    private Long id;
    private Long userId;
    private String userName;
    private Boolean muted;
    private Boolean videoOn;
    private LocalDateTime joinedAt;
    private LocalDateTime leftAt;
}
