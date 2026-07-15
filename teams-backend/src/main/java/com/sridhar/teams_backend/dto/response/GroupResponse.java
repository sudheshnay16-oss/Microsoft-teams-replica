package com.sridhar.teams_backend.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class GroupResponse {
    private Long id;
    private String groupName;
    private String groupCode;
    private String description;
    private Long createdById;
    private String createdByName;
    private Integer memberCount;
}
