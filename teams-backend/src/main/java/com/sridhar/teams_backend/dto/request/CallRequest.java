package com.sridhar.teams_backend.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CallRequest {
    @NotNull(message = "Caller id is needed")
    private Long callerId;
    @NotNull(message = "Receiver id is needed")
    private Long receiverId;
    private String type = "ONE_TO_ONE";
}
