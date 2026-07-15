package com.sridhar.teams_backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class GroupMessageRequest {
    @NotNull(message = "Sender id is needed")
    private Long senderId;
    @NotBlank(message = "Message content is needed")
    private String content;
}
