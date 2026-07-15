package com.sridhar.teams_backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DirectMessageRequest {
    @NotNull(message = "Sender id is needed")
    private Long senderId;
    @NotNull(message = "Receiver id is needed")
    private Long receiverId;
    @NotBlank(message = "Message content is needed")
    private String content;
}
