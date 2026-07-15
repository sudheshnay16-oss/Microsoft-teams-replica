package com.sridhar.teams_backend.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ChannelResponse {
    private Long id;
    private String channelName;
    private String channelCode;
    private String description;
    private String type;
    private String teamCode;
    private String teamName;
}
