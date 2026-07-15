package com.sridhar.teams_backend.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class GroupMemberResponse {
    private Long id;
    private Long userId;
    private String userName;
    private Boolean admin;
}
