package com.sridhar.teams_backend.service;

import com.sridhar.teams_backend.dto.request.DirectMessageRequest;
import com.sridhar.teams_backend.dto.response.DirectMessageResponse;
import com.sridhar.teams_backend.dto.response.UserResponse;
import jakarta.validation.Valid;

import java.util.List;

public interface ChatService {
    DirectMessageResponse sendMessage(@Valid DirectMessageRequest request);
    List<DirectMessageResponse> getConversation(Long userId, Long partnerId);
    List<UserResponse> getChatPartners(Long userId);
    void markRead(Long userId, Long partnerId);
}
