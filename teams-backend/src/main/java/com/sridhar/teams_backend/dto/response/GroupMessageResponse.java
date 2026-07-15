package com.sridhar.teams_backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class GroupMessageResponse {
    private Long id;
    private String groupCode;
    private Long senderId;
    private String senderName;
    private String content;
    private Boolean pinned;
    private LocalDateTime createdAt;
}
