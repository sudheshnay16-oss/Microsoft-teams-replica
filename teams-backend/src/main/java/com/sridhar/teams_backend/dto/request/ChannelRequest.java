package com.sridhar.teams_backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ChannelRequest {
    @NotBlank(message = "Invalid Channel Name")
    private String channelName;
    @NotBlank(message = "Description is needed")
    private String description;
    @NotNull(message = "Channel type is needed (STANDARD, PRIVATE, SHARED)")
    private String type;
    @NotBlank(message = "Team code is needed")
    private String teamCode;
}
