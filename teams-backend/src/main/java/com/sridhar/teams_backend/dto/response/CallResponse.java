package com.sridhar.teams_backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class CallResponse {
    private Long id;
    private String callCode;
    private Long callerId;
    private String callerName;
    private Long receiverId;
    private String receiverName;
    private String type;
    private String status;
    private Boolean callerMuted;
    private Boolean receiverMuted;
    private String transferredToName;
    private LocalDateTime startedAt;
    private LocalDateTime endedAt;
    private LocalDateTime createdAt;
}
