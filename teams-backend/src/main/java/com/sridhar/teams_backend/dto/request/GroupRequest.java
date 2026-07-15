package com.sridhar.teams_backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class GroupRequest {
    @NotBlank(message = "Group name is needed")
    private String groupName;
    private String description;
    @NotNull(message = "Creator id is needed")
    private Long createdById;
}
