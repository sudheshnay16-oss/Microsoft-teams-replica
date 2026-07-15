package com.sridhar.teams_backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ChannelMessageResponse {
    private Long id;
    private String content;
    private Boolean announcement;
    private Long senderId;
    private String senderName;
    private String channelCode;
    private LocalDateTime createdAt;
}
