package com.sridhar.teams_backend.service;

import com.sridhar.teams_backend.dto.request.GroupMessageRequest;
import com.sridhar.teams_backend.dto.request.GroupRequest;
import com.sridhar.teams_backend.dto.response.GroupMemberResponse;
import com.sridhar.teams_backend.dto.response.GroupMessageResponse;
import com.sridhar.teams_backend.dto.response.GroupResponse;
import jakarta.validation.Valid;

import java.util.List;

public interface GroupService {
    GroupResponse createGroup(@Valid GroupRequest request);
    List<GroupResponse> getMyGroups(Long userId);
    GroupResponse getGroup(String groupCode);
    GroupMemberResponse addMember(String groupCode, Long userId, boolean admin);
    void removeMember(String groupCode, Long userId);
    List<GroupMemberResponse> getMembers(String groupCode);
    GroupMessageResponse sendMessage(String groupCode, @Valid GroupMessageRequest request);
    List<GroupMessageResponse> getMessages(String groupCode);
    List<GroupMessageResponse> getPinnedMessages(String groupCode);
    GroupMessageResponse pinMessage(Long messageId, boolean pinned);
}
